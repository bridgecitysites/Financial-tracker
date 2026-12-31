// MHAP Financials: AI helper (Supabase Edge Function named "ai").
// Tries AI providers in order and moves on to the next one when a provider
// is missing a key, out of free requests, busy, or failing.
// All keys stay on the server, never in the app.
//
// Secrets to set in Supabase > Edge Functions > Secrets (add only the ones you use):
//   GROQ_API_KEY       free key from console.groq.com
//   GEMINI_API_KEY     free key from aistudio.google.com
//   ANTHROPIC_API_KEY  paid key from console.anthropic.com (optional)
//   ALLOWED_EMAILS     comma-separated emails of family members (recommended)
// Optional:
//   AI_ORDER           order to try, default "groq,gemini,claude"
//   GROQ_MODEL         default openai/gpt-oss-120b
//   GEMINI_MODEL       default gemini-flash-latest
//   CLAUDE_MODEL       default claude-haiku-5-5
//   GROQ_VISION_MODEL  model for receipt photos on Groq, default qwen/qwen3.8-27b
//   GEMINI_VISION_MODEL model for receipt photos on Gemini, default same as GEMINI_MODEL
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
type Msg = { role: "user" | "assistant"; content: string | Part[] };

// Accept plain text, or text plus up to 3 photos sent as data URLs (receipts).
function cleanContent(c: unknown): string | Part[] | null {
  if (typeof c === "string") return c.trim() ? c.slice(0, 60000) : null;
  if (!Array.isArray(c)) return null;
  const parts: Part[] = [];
  let images = 0;
  for (const p of c.slice(0, 8) as any[]) {
    if (p?.type === "text" && typeof p.text === "string" && p.text.trim()) parts.push({ type: "text", text: p.text.slice(0, 60000) });
    else if (p?.type === "image_url" && typeof p.image_url?.url === "string" && images < 3 &&
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(p.image_url.url) && p.image_url.url.length < 7_000_000) {
      parts.push({ type: "image_url", image_url: { url: p.image_url.url } });
      images++;
    }
  }
  return parts.some((x) => x.type === "text") ? parts : null;
}
const hasImage = (m: Msg[]) => m.some((x) => Array.isArray(x.content) && x.content.some((p) => p.type === "image_url"));
// Claude takes images in its own format.
const toClaude = (m: Msg[]) => m.map((x) => ({
  role: x.role,
  content: typeof x.content === "string" ? x.content : x.content.map((p) => {
    if (p.type === "text") return { type: "text", text: p.text };
    const mt = p.image_url.url.match(/^data:(image\/[a-z]+);base64,(.*)$/s);
    return { type: "image", source: { type: "base64", media_type: mt ? mt[1].replace("jpg", "jpeg") : "image/jpeg", data: mt ? mt[2] : "" } };
  }),
}));
type Result = { ok: true; text: string } | { ok: false; status: number; error: string };

const env = (k: string) => Deno.env.get(k) ?? "";

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<{ status: number; data: any }> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: ctl.signal });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  } catch {
    return { status: 504, data: { error: { message: "No answer in time" } } };
  } finally {
    clearTimeout(timer);
  }
}

// Groq and Gemini both speak the OpenAI chat format.
async function openAIStyle(url: string, key: string, model: string, messages: Msg[], max: number): Promise<Result> {
  const { status, data } = await post(url, { Authorization: `Bearer ${key}` }, { model, messages, max_tokens: max });
  if (status !== 200) return { ok: false, status, error: data?.error?.message ?? `HTTP ${status}` };
  const text = data?.choices?.[0]?.message?.content ?? "";
  return text ? { ok: true, text } : { ok: false, status: 502, error: "Empty answer" };
}

const PROVIDERS: Record<string, { name: string; key: string; run: (m: Msg[], max: number) => Promise<Result> }> = {
  groq: {
    name: "Groq", key: "GROQ_API_KEY",
    run: (m, max) => openAIStyle("https://api.groq.com/openai/v1/chat/completions", env("GROQ_API_KEY"), hasImage(m) ? (env("GROQ_VISION_MODEL") || "qwen/qwen3.8-27b") : (env("GROQ_MODEL") || "openai/gpt-oss-120b"), m, max),
  },
  gemini: {
    name: "Gemini", key: "GEMINI_API_KEY",
    run: (m, max) => openAIStyle("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", env("GEMINI_API_KEY"), (hasImage(m) && env("GEMINI_VISION_MODEL")) || env("GEMINI_MODEL") || "gemini-flash-latest", m, max),
  },
  claude: {
    name: "Claude", key: "ANTHROPIC_API_KEY",
    run: async (m, max) => {
      const { status, data } = await post("https://api.anthropic.com/v1/messages",
        { "x-api-key": env("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01" },
        { model: env("CLAUDE_MODEL") || "claude-haiku-5-5", max_tokens: Math.max(max, 6000), messages: toClaude(m) });
      if (status !== 200) return { ok: false, status, error: data?.error?.message ?? `HTTP ${status}` };
      const text = (data?.content ?? []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
      return text ? { ok: true, text } : { ok: false, status: 502, error: "Empty answer" };
    },
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  // Who is asking?
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"));
  const { data: { user }, error: authError } = await sb.auth.getUser(token);
  if (authError || !user) return json({ error: "Sign in first" }, 401);
  const allowed = env("ALLOWED_EMAILS").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (allowed.length && !allowed.includes((user.email ?? "").toLowerCase())) return json({ error: "Not on the family list" }, 403);

  // What are they asking?
  let body: { messages?: unknown; max_tokens?: unknown };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const messages: Msg[] = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m: any) => m && (m.role === "user" || m.role === "assistant"))
    .map((m: any) => ({ role: m.role, content: cleanContent(m.content) }))
    .filter((m: any) => m.content !== null)
    .slice(-20) as Msg[];
  if (!messages.length || messages[0].role !== "user" || messages[messages.length - 1].role !== "user") {
    return json({ error: "No question" }, 400);
  }
  const max = Math.min(Number(body.max_tokens) || 2500, 4000);

  // Try each provider in turn.
  const order = (env("AI_ORDER") || "groq,gemini,claude").split(",").map((s) => s.trim().toLowerCase()).filter((p) => PROVIDERS[p]);
  const tried: string[] = [];
  let sawLimit = false;
  for (const id of order) {
    const p = PROVIDERS[id];
    if (!env(p.key)) continue;
    const r = await p.run(messages, max);
    if (r.ok) return json({ text: r.text, provider: p.name });
    if (r.status === 429) sawLimit = true;
    tried.push(`${p.name}: ${r.error}`);
    console.log(`AI provider ${p.name} failed (${r.status}): ${r.error}`);
  }
  if (!tried.length) return json({ error: "No AI provider is set up yet" }, 503);
  return json({ error: "Every AI provider is busy or out of free requests. Try again later.", details: tried }, sawLimit ? 429 : 502);
});

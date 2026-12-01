// MHAP Financials: Claude helper (Supabase Edge Function named "claude").
// Keeps the Claude API key on the server. Only signed-in users can call it,
// and if ALLOWED_EMAILS is set, only those people.
//
// Secrets to set in Supabase > Edge Functions > Secrets:
//   ANTHROPIC_API_KEY  your key from console.anthropic.com (required)
//   ALLOWED_EMAILS     comma-separated emails of family members (recommended)
//   CLAUDE_MODEL       optional; defaults to claude-haiku-5-5 (the cheapest)
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  // Who is asking?
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data: { user }, error: authError } = await sb.auth.getUser(token);
  if (authError || !user) return json({ error: "Sign in first" }, 401);

  const allowed = (Deno.env.get("ALLOWED_EMAILS") ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (allowed.length && !allowed.includes((user.email ?? "").toLowerCase())) return json({ error: "Not on the family list" }, 403);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "Claude isn't set up yet" }, 503);

  // What are they asking?
  let body: { messages?: unknown; max_tokens?: unknown };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 60000) }));
  if (!messages.length || messages[0].role !== "user" || messages[messages.length - 1].role !== "user") {
    return json({ error: "No question" }, 400);
  }

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("CLAUDE_MODEL") || "claude-haiku-5-5",
      max_tokens: Math.min(Number(body.max_tokens) || 1500, 4000),
      messages,
    }),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) return json({ error: out?.error?.message ?? "Claude error" }, r.status === 429 ? 429 : 502);
  const text = (out.content ?? []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
  return json({ text });
});

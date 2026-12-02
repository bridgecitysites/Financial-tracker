# MHAP Financials

Personal and family finance PWA. Static site on GitHub Pages (serves `main`), Supabase for data and login, AI through the Supabase Edge Function `ai`.

## Layout
- `index.html` - the whole app. `<script id="main">` is one `{...}` block, so A, V, S, FM, UI are block-scoped: add code inside it, before `/* ---------- events ---------- */`
- `src/extra*.js` - readable copies of code pasted into index.html; change both, they are not loaded on their own
- New text uses `L(en, fr)`; `fr.js` translates older English strings by dictionary and patterns
- Rank tracking (`src/extra4.js`): `S.rank` holds what each person chose to rank by; `rankStat()` returns 0-1 progress (null = the game's own rules), and each game maps it evenly across its ranks with `rkPos`
- Art: `assets/**/*.svg` are sources; `python3 tools/build-art.py` packs them into `art.js` (`window.MHAP_ART`, keys `md0-7` medals, `cr0-10` crests, `gf0-10` gifts, `fr0-8` fruits, `tree`, `av-*`). `src/extra5.js` inlines them (`artSvg`, `artMedal`, `artTree`) and holds sounds (`snd`, saved per device in `mhap-snd`), click ripples and the Aniki rank-up / Donna bloom / Prio ceremony effects. Old hand-drawn SVGs remain as fallbacks if `art.js` is missing. Motion is in `mhap-effects.css` and depends on class names inside the SVGs
- `themes.css` - Aniki (Dota 2), Prio (vampire), Donna Kiclaire (faith); selected by `html[data-mode]`
- `icons/cursor-*.svg` are the sources for the theme cursors; run `python3 tests/cursors.py` to regenerate the 32x32 PNGs. The hotspot is set in `themes.css` (`url(...) x y`)
- `sw.js` - bump `CACHE` on every release; add new static files to `SHELL`
- `supabase/functions/ai/index.ts` - changes only go live when the owner redeploys it in the Supabase dashboard (update the existing `ai` function's code)

## Secrets
- `config.js` holds only the Supabase URL and publishable key. Never commit the secret key, service_role key, database password or AI keys; AI keys live in Edge Function secrets

## Tests (`tests/`)
- Playwright with a fake supabase-js (`tests/sbmock.js`, swapped in via `route('**/supabase.js')`). Run `python3 tests/run4.py` ... `run9.py` and `collect_fr.py`; each prints `errors []` when clean. Set `CHROME=/path/to/chrome` if Playwright has no bundled browser
- The Donna blessing button is `data-a=amen` (not close); tests close modals with either. `run9.py` stubs `Audio` and prints which sounds played
- Pre-set `mhap-vtier-<uid>` and `mhap-bless-<uid>` in localStorage, or theme ceremonies block clicks; the avatar bobs, so click it with `force=True`
- Edge Function: `node --experimental-strip-types tests/fntest.mjs`
- Screenshots go to `tests/out/` (git-ignored)

## Push
- `git -c push.negotiate=true push origin main`

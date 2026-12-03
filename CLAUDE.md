# MHAP Financials

Personal and family finance PWA. Static site on GitHub Pages (serves `main`), Supabase for data and login, AI through the Supabase Edge Function `ai`.

## Layout
- `index.html` - the whole app. `<script id="main">` is one `{...}` block, so A, V, S, FM, UI are block-scoped: add code inside it, before `/* ---------- events ---------- */`
- `src/extra*.js` - readable copies of code pasted into index.html; change both, they are not loaded on their own
- New text uses `L(en, fr)`; `fr.js` translates older English strings by dictionary and patterns
- Rank tracking (`src/extra4.js`): `S.rank` holds what each person chose to rank by; `rankStat()` returns 0-1 progress (null = the game's own rules), and each game maps it evenly across its ranks with `rkPos`
- Art: `assets/**/*.svg` are sources; `python3 tools/build-art.py` packs them into `art.js` (`window.MHAP_ART`, keys `md0-7` medals, `cr0-10` crests, `gf0-10` gifts, `fr0-8` fruits, `tree`, `av-*`). `src/extra5.js` inlines them (`artSvg`, `artMedal`, `artTree`) and holds sounds (`snd`, saved per device in `mhap-snd`), click ripples and the Aniki rank-up / Donna bloom / Prio ceremony effects. Old hand-drawn SVGs remain as fallbacks if `art.js` is missing. Motion is in `mhap-effects.css` and depends on class names inside the SVGs
- `themes.css` - Aniki (Dota 2), Prio (vampire), Donna Kiclaire (faith), Rapho (Gear 5 purple/white + Zoro green/black); selected by `html[data-mode]`
- `icons/cursor-*.svg` are the sources for the theme cursors; run `python3 tests/cursors.py` to regenerate the 32x32 PNGs. The hotspot is set in `themes.css` (`url(...) x y`)
- `sw.js` - bump `CACHE` on every release **and `APPV` in `src/extra12.js`/index.html to the same value** (the Update button compares them); add new static files to `SHELL`. Own files are network-first (`cache:'no-cache'`), so a release shows on the next load; the cache is only the offline fallback
- `supabase/functions/ai/index.ts` - changes only go live when the owner redeploys it in the Supabase dashboard (update the existing `ai` function's code)

- Voice (`src/extra6.js`): `say()` picks a voice, splits into sentences, keeps Chrome speech alive; every avatar message has a read button (`A.avread`); Setup has a test button (`avtest`)
- Phone (`src/extra7.js`, `phone.css`): `html.phone` shows the bottom tab bar and More sheet; `LAY` in `mhap-layout` is auto/phone/desktop (Setup > Layout); on a phone forced to desktop a "Phone version" pill (`#deskpill`) returns
- Donna tree: 11 stages in `TREE`; blessing keys `tree0`..`tree10`, so tests pre-set them in `mhap-bless-<uid>`
- Rapho (`src/extra8.js`): Blade form (ranks 0-5, green/black) then Sun form (rank 6+, purple/white), `html.rp-sun`; rank emblems `assets/ranks/rapho/*.svg` are now the final versions from the mhap-assets Second Run pack (do not re-run `tools/make-rapho-art.py` for them, it would overwrite them); run `build-art.py` after any change; sounds `assets/sounds/rapho-*.mp3`. Characters are original, not Luffy or Zoro
- Rapho part two (`src/extra9.js`): the crest, the moon leap and the two drawing styles
  - Crest figure: Kumo the cloud drummer, `tools/make-rapho-silhouette.py` -> `assets/brand/` -> art keys `rp-sil`, `rp-par`. The owner can pick their own figure from the device (Setup > Moon leap figure, `src/extra17.js`): shrunk to 600px, light background and edge-touching dark corners removed, specks dropped, trimmed, stored as a data URL in `mhap-rapho-sil` (this device only; never committed)
  - Moon leap (`rpLeap`): full-screen night sky, the figure arcs over the moon, `assets/sounds/rapho-drums.mp3` (built by `tools/make-rapho-drums.py`). Plays at most once a calendar day (`mhap-rapho-day`), always when the Sun form first wakes (`mhap-rapho-sun-<uid>`) and from the Setup button. Click, Esc, space or enter skips it
  - The two styles (`rpFx`): Blade is a cut frame, lightning and green flame; Sun is squash-and-stretch, cloud puffs and a shouted word. `rsVal` decides which: a batch of new rows that leaves you up gets the Sun, down gets the Blade. `mhap-rapho-fx` is the Setup dial (both/blade/sun). One beat per 700 ms, and nothing at all under reduced motion, so it can never strobe
  - The manga page (panel gutters and screentone) is pure CSS on the body in `themes.css`, so it cannot disturb layout or stacking
  - Hooks wrap `A.viok` and `FM.tx`, not `entrySnd` (that one is a `const` and cannot be reassigned)
  - Tests pre-set `mhap-rapho-day` so the leap does not cover the UI they are clicking; `run12.py` deliberately leaves it unset
- Rapho final (`src/extra10.js`): snail-phone logo (`rp-snail`, replaces the crest; the drummer figure now only flies in the moon leap), figurehead avatars, page icons (`ri-<page>`, swapped into `NICON` only for this theme), page flags (`rf-<page>`, put into `.vh h1`), katana card edges and sheath under `.vh` (`assets/brand/katana-*.svg`, CSS only), emerald `.btn.p`, Sun-form clouds, and the Set Sail opening `rpOpen()`
  - Art: `python3 tools/make-rapho-final.py` (also redraws rank emblems 01-06 and 08 inside the pack's frames) then `build-art.py`. Rank 3 is now Crow's Nest
  - The opening plays when the form differs from `mhap-rapho-form-<uid>` (first visit counts), only on the current month; `mhap-rapho-open`=`off` disables it (Setup), and every test except `run12.py` sets that. The daily leap and the Sun-wake leap are gone; the leap is a Setup button
  - `tests/shot_rapho.py` takes screenshots of both forms and the opening (not a pass/fail test)
- Family layout (`src/extra18.js`): the Family tab holds categories/budgets, shared bills and goals (`famShared()` = `FAMSET_BODY` minus its first card; kids card sits before `.famcats`); People, Add people and Family name/sharing are a `#famsec` block in Setup right after the Bill reminders grid (built from `V.famsettings()`); the Family settings page is no longer in the menu and `#famsettings` redirects to Setup; `gofamset` scrolls there
- Family people and invites (`src/extra11.js`, `V.famsettings` now only a source for Setup): people list, invite code always shown, invite link (`?join=CODE` pre-fills the Join form), copy/share message, email several people (mailto with bcc), owner removes members via the `remove_member` RPC (in `supabase/setup.sql`; the owner must run that file again in the Supabase SQL editor), Leave family. `FAMSET_BODY` holds the shared settings that used to be a `<details>` at the bottom of Family. Members who left keep their entries but are `gone` and no longer share costs
- Update button (`src/extra12.js`; in Setup (`#updset`) and the phone More sheet, no longer in the header): saves, updates the service worker, clears caches, re-downloads files with `cache:'reload'`, reloads (which re-reads data). Checks `sw.js` on load, on return and every 30 min and marks the button when a newer version is waiting. Tests set `window.__noReload`
- Greeting on Overview (`src/extra13.js`): one line per theme (Day, Dark, Aniki, Prio, Rapho Blade/Sun) for every theme except Donna, which keeps `verseCard`. Name is `S.greet` (saved with the account), set in Setup > Appearance (`data-greet2`); falls back to the family nickname, then the email name. Placed by `queueMicrotask` right after `.vi` so it sits first
- Compact Setup/Family settings (`src/extra14.js` + themes.css `#view[data-page]`): grids `align-items:start`, Appearance moved full width (themes in a row, options in columns), category tables in two columns >=1100px via `:has([data-ce])`/`:has([data-fc])`. Family admin `FAM_ADMIN` = munuange@gmail.com can rename members (`settings.names`, read first by `nm()`); UI-only gate (any member could write settings directly)
- Phone polish (phone.css bottom block, `src/extra15.js`): `.vh>div{flex:0 0 auto}` fixes a 420px gap, one-line voice bar, swipeable action/filter rows (width 100vw), frosted tab bar with active pill, grouped More sheet (`MG` in extra7), compact budget rows, page fade-in `.phin`
- Voice input part two (`src/extra16.js`): `edit_transaction`/`delete_transaction` (the prompt gets `CONTEXT.transactions` with refs `t0..` from `viTxCtx()`, mapped in `UI.vi.refs`; balances are reversed and re-applied), `add_category` (created before other ops so they can use it; ids picked up via a temporary push into `S.cats` during resolve) and `edit_category`. Wrappers around `viResolve`, `opBad`, `fval`, `finput`, `viModal`, `applyPersonal`, `opSentence`. Tests drive the mock AI with `window.__viReply` and read `window.__viPrompt` (`run15.py`)
- Cursors: the pack's cursors are in `assets/cursors/`; the earlier set is kept in `assets/cursors-old/`
- Tests also: `run10.py` (voice), `run11.py` (Rapho, Donna steps, phone), `run12.py` (Rapho opening, logo, the two styles), `run13.py` (Family settings, invites, remove member, Update button, greetings), `run14.py` (admin name editing, compact Setup); `tests/sbmock.js` takes the login email from `SBMOCK_EMAIL`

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

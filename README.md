# MHAP Financials

A personal and family finance tracker you can install on phones and computers.

- **Personal side:** accounts, net worth, transactions, budgets (zero-based, flex, spending plan), cash flow and reports, recurring bills and a bill calendar, goals, debt payoff (avalanche and snowball), investments, retirement and FIRE planning. Private to each person.
- **Family side:** a shared family budget, shared bills, family goals, and who paid what, with fair shares and settle-up. Shared only with members of your family.
- **Verbal input:** on every page, say or type what changed ("got paid 2,450, spent 86 at Costco"). An AI service turns it into changes you review, edit, then confirm.
- **Day and dark mode.**

## How it fits together

| Part | Where it lives |
|---|---|
| The app (`index.html`, icons, offline support) | This repository, published with GitHub Pages |
| Accounts and data | Supabase (database with Row Level Security) |
| AI for verbal input and Ask AI | A Supabase Edge Function (`ai`) that tries Groq, then Gemini, then Claude, and keeps every key on the server |

`config.js` holds the Supabase project URL and publishable key. Both are meant to be public. Never commit a secret key or any AI API key.

## Setup checklist

1. **Database:** run `supabase/setup.sql` in Supabase > SQL Editor. (Done.)
2. **Publish the app:** GitHub > Settings > Pages > Deploy from a branch > `main` / root. (A public repo is needed on GitHub's free plan.)
3. **Sign-in links:** Supabase > Authentication > URL Configuration. Set Site URL to the Pages address and add it under Redirect URLs.
4. **AI:** Supabase > Edge Functions > Deploy a new function > Via editor. Name it `ai` and paste `supabase/functions/ai/index.ts`. Then, under Edge Functions > Secrets, add `GROQ_API_KEY` (free), optionally `GEMINI_API_KEY` (free) and `ANTHROPIC_API_KEY` (paid), and `ALLOWED_EMAILS`. The function uses them in that order and moves to the next one when a provider runs out of free requests.
5. **After the family has signed up:** turn off new sign-ups in Supabase > Authentication > Sign In / Providers, so strangers can't create accounts.

## Installing

- **iPhone or iPad:** open the link in Safari, tap Share, then Add to Home Screen.
- **Android:** open the link in Chrome, then tap Install app in the menu.
- **Windows or Mac:** open the link in Chrome or Edge, then click the install icon in the address bar, or use the Install button in Setup & data.

## Live app

https://bridgecitysites.github.io/Financial-tracker/

## Themes and extras (December 2026)

- **Themes** (top bar menu, or Setup › Appearance): Day, Dark, **Aniki** (inspired by Dota 2), **Prio** (inspired by Interview with the Vampire) and **Donna Kiclaire** (faith, Congo colours and extra-large, plain-language screens). All art and text in the themes is original.
- **Receipt photos**: the 📷 button next to verbal input reads a receipt with AI. Needs the updated `ai` function (redeploy `supabase/functions/ai/index.ts`). Optional secrets: `GROQ_VISION_MODEL`, `GEMINI_VISION_MODEL`.
- **Free offline reader**: when no AI is available, simple English or French sentences are read on the device.
- **Bill reminders** (Setup): device notifications, plus a calendar file that reminds you even when the app is closed.
- **Monthly recap**, **CSV export**, **print / save as PDF**, **split a purchase**, **kids' allowance and chores** (Family), **savings challenges** (Goals).
- **Floating assistant** for each theme (Penny, Sentinel, Courier, Rashid, Shalom): tap to ask about your money by voice or text, it answers aloud; tap › to tuck it into the screen edge.
- **Edit names** button on most pages: tap any category, account, goal, bill or family name to rename or change it.
- **Theme games:** Aniki ranks you from Herald to Immortal by savings rate (with reliable and unreliable gold, and buyback). Prio ages your vampire from Fledgling to the Mother by good money habits, unlocking powers, and the familiar Rashid reveals who he really is at 500 years. Donna Kiclaire grows a mustard seed into a great tree as you save, with nine fruits of the Spirit that each open a Bible verse in your verse book.
- **Choose what moves your rank:** click your rank (or *What moves my rank*) in Aniki, Prio or Donna Kiclaire. Follow the game's own rules, a savings goal with a date (with an on-pace marker), your savings balance, total money kept, net worth, this month's savings rate, or months under budget. A panel beside it shows every rank from first to highest, and the highest burns in the theme's own style.
- **Art pack and sounds (v9):** painted SVG art for the Penny, Sentinel, Shalom and Rashid avatars (and Rashid's reveal), the eight Aniki rank medals, eleven Prio crests and gifts, the five-stage mustard tree and nine fruits of the Spirit. The parts of the art move: a light sweep and glow on the current medal, a forge burst on a rank up, candle flicker on vampire gifts, sunbeams and nesting doves in the tree, Shalom's halo, a click ripple in the three themes, an Amen bloom. Fifteen short sounds (coin, drone ping, gold, banner, rank up, tape click, heartbeat, piano, tray drop, dove, amen and so on) play on matching moments; Setup › Appearance has an on/off switch and a volume slider, saved on that device only. Motion stops when the device is set to reduce motion.
- **Theme cursors:** an armoured gauntlet pointing with one finger, red gem on the back (Aniki), Rashid with his tray (Prio), a brown hand pointing down from a white robe (Donna Kiclaire).

## Art and sounds: how to change them
- Sources live in `assets/` (`avatars`, `ranks/aniki`, `ranks/prio`, `ranks/prio-gifts`, `tree`, `tree/fruits-of-spirit` as SVG; `sounds` as MP3). `assets/cursors-alt/` keeps the other cursor set (arrow, dove, dagger, pen and mask); the live cursors are in `icons/`.
- After changing any SVG, run `python3 tools/build-art.py`. It rewrites `art.js`, the one file the app loads. Commit both.
- Motion for the art is in `mhap-effects.css` and targets class names inside the SVGs (`rank-sheen`, `canopy`, `shalom-halo`, `rv-mask` and so on), so keep those names when redrawing.

## December 2 update
- **Rapho theme**: new fifth look mixing Gear 5 (dark purple and white) with Zoro (dark green and black). It starts in a green Blade form and becomes the purple and white Sun form at rank 6. Own art, sounds, cursors, avatar and rank ladder. Characters are original designs in those colours.
- **Cursors**: the cursor pack is used for every theme.
- **Avatar voice**: each message has a read-aloud button, and Setup has a sound test.
- **Donna Kiclaire**: tidier page, and the mustard seed now grows through 11 steps.
- **Phone version**: bottom tab bar and More sheet. Setup > Layout lets you choose Auto, Phone or Desktop; a "Phone version" button brings you back.

## Rapho: the crest, the leap and the two styles (December 2)
- **The crest** is Kumo, the Rapho crew's cloud drummer, mid-leap inside a moon, top left. Tap it and he hops. Setup > Crest picture lets you point it at your own image file instead.
- **The moon leap** plays him arcing over a full moon while the drums come up. Once a day, again the first time the Sun form wakes, and any time from the Setup button. Any click or key skips it.
- **Two ways of drawing.** Money going out is drawn the hard way: a cut frame, lightning and green flame. Money kept or earned is drawn the soft way: the card squashes and springs, cloud puffs burst and a word is shouted. Setup lets you pick Both, Blade only or Sun only.
- **The page** sits on faint manga panel gutters and screentone, inked green in Blade form and violet in Sun form.
- Everything here is our own art and our own drum pattern. Turn the motion off with your system's reduced-motion setting, and the sound off in Setup.


## Rapho: final touches (December 2)
- **Logo**: the crew's snail phone (emerald handset, gold spiral shell). **Avatar**: the ship's carved sun figurehead, calm by moonlight in Blade form and laughing in the Sun form.
- **Page icons**: a Log Pose, treasure chest, coin pouch, ship's wheel and more, beside the Q W E R hotkeys. Every page title flies its own original skull flag.
- **Katanas** lie along card edges in four colours (pale, crimson, black, gold and lilac); a sheathed katana sits under each page title; the rank card wears three gold studs. Action buttons are shiny emerald; in Sun form clouds gather on card corners.
- **Ranks**: new pictures for Stowaway (barrel), Deckhand (mop and rope), Crow's Nest (was Lookout), the blade ranks (each blade its own colour) and Captain (coat and ship's wheel).
- **Set Sail opening**: heartbeat into drums, a ship crosses a cloud sea under the moon, three katana cuts split the screen into manga panels, then your wanted poster. Plays only when your form changes (Blade to Sun or back). Setup > Set Sail opening turns it off or replays it.

## Where each theme lives
| Theme | Code | Styles | Art |
|---|---|---|---|
| Aniki (Dota 2) | `index.html` (search `Aniki`), `src/extra4.js`, `src/extra5.js` | `themes.css` (`data-mode=aniki`) | `assets/ranks/aniki`, `assets/sounds/aniki-*` |
| Prio (vampire) | `index.html` (search `Prio`), `src/extra5.js` | `themes.css` (`data-mode=prio`) | `assets/ranks/prio`, `assets/ranks/prio-gifts`, `assets/sounds/prio-*` |
| Donna Kiclaire | `index.html` (search `Donna`), `src/extra5.js` | `themes.css` (`data-mode=donna`) | `assets/tree`, `assets/sounds/donna-*` |
| Rapho (One Piece) | `src/extra8.js`, `src/extra9.js`, `src/extra10.js` | `themes.css` (`data-mode=rapho`) | `assets/ranks/rapho`, `assets/brand`, `assets/icons-rapho`, `assets/flags-rapho`, `assets/sounds/rapho-*`; made by `tools/make-rapho-*.py` |
All art is packed into `art.js` by `python3 tools/build-art.py`.

## Family settings and the Update button (December 2)
- **Family settings** is now its own page (Family settings in the menu, hotkey G). It lists everyone in the family, always shows the invite code, and adds an invite link, a copy/share invite message and an email to several people at once. There is no limit on how many people join; each makes their own account. The person who started the family can remove someone; anyone can leave. Names, cost sharing, categories, bills and goals moved here from the bottom of the Family page.
- **One-time database step:** to allow removing members, open Supabase > SQL editor, paste all of `supabase/setup.sql` and run it. It is safe to run again; nothing is deleted.
- **Update button** (⟳, top right; in the More sheet on phones): saves your changes, fetches the newest version of the app and reloads your data. A green dot appears on it when a new version is waiting. The app also now checks for new files on every load, so releases show up straight away.
- **Greeting on Overview** for every theme except Donna Kiclaire (which keeps Mbote): each person sets the name in Setup > Appearance > Name used in greetings. It is saved with their account. Setup also has an App updates card with the Update button.

## Compact settings, family names and the phone (December 2)
- Setup and Family settings are much shorter: cards no longer stretch, Appearance is laid out across the page, and categories sit two per row on wide screens.
- The login munuange@gmail.com can rename any family member in Family settings; everyone sees the new names.
- Phone: page headers no longer leave a big gap, the voice bar is one line, page actions and filters scroll sideways, the tab bar is frosted with a highlight on the current tab, the More sheet is grouped (Money, Family, Plan ahead, Help and settings), budget rows are compact, and pages fade in.
- **Voice input can now fix things**: change or delete a transaction you already logged ("the 86 at Costco was actually 68, on my Visa", "delete the duplicate Netflix"), and create or rename categories ("add a Coffee category under flexible spending"). It always shows you the change first. The Update button now lives in Setup (and in More on phones).
- **Your own moon-leap figure**: Setup (Rapho theme) > Moon leap figure > Choose File. Pick the picture from your computer or phone; the background is made see-through automatically and it stays on that device.
- **Family reorganised**: the Family tab now has the family categories and budgets, shared bills and goals, so everyone sets them there and Family overview adds them up. People, Add people and the family name and cost sharing moved to Setup & data, right under Bill reminders. The separate Family settings page is gone.

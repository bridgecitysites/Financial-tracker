# MHAP Financials

A personal and family finance tracker you can install on phones and computers.

- **Personal side:** accounts, net worth, transactions, budgets (zero-based, flex, spending plan), cash flow and reports, recurring bills and a bill calendar, goals, debt payoff (avalanche and snowball), investments, retirement and FIRE planning. Private to each person.
- **Family side:** a shared family budget, shared bills, family goals, and who paid what, with fair shares and settle-up. Shared only with members of your family.
- **Verbal input:** on every page, say or type what changed ("got paid 2,450, spent 86 at Costco"). Claude turns it into changes you review, edit, then confirm.
- **Day and dark mode.**

## How it fits together

| Part | Where it lives |
|---|---|
| The app (`index.html`, icons, offline support) | This repository, published with GitHub Pages |
| Accounts and data | Supabase (database with Row Level Security) |
| Claude for verbal input and Ask Claude | A Supabase Edge Function that keeps the API key on the server |

`config.js` holds the Supabase project URL and publishable key. Both are meant to be public. Never commit a secret key or the Claude API key.

## Setup checklist

1. **Database:** run `supabase/setup.sql` in Supabase > SQL Editor. (Done.)
2. **Publish the app:** GitHub > Settings > Pages > Deploy from a branch > `main` / root. (A public repo is needed on GitHub's free plan.)
3. **Sign-in links:** Supabase > Authentication > URL Configuration. Set Site URL to the Pages address and add it under Redirect URLs.
4. **Claude:** Supabase > Edge Functions > Deploy a new function > Via editor. Name it `claude` and paste `supabase/functions/claude/index.ts`. Then, under Edge Functions > Secrets, add `ANTHROPIC_API_KEY` and `ALLOWED_EMAILS`.
5. **After the family has signed up:** turn off new sign-ups in Supabase > Authentication > Sign In / Providers, so strangers can't create accounts.

## Installing

- **iPhone or iPad:** open the link in Safari, tap Share, then Add to Home Screen.
- **Android:** open the link in Chrome, then tap Install app in the menu.
- **Windows or Mac:** open the link in Chrome or Edge, then click the install icon in the address bar, or use the Install button in Setup & data.

## Live app

https://bridgecitysites.github.io/Financial-tracker/

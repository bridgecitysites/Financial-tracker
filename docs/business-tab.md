# Business tab and Studio sync (plan, 2026-12-23)

A private, owner-only **Business** page in MHAP Financials that shows Bridge City Studio's money at a glance, fed by a file the Studio app makes on the owner's PC. Code: `src/extra20.js` (pasted into `index.html`). Test: `tests/run18.py`.

## Data flow (local-first, no new server)

```
Studio app (owner's PC, 127.0.0.1)          MHAP Financials (browser)
  books, ledger, CFO, taxes                   Business tab (owner login only)
        │  "Export for MHAP" button                 ▲
        ▼                                           │ Import file (picker)
  mhap-business-<date>.json  ── owner moves it ──►  validate → checksum → strip → keep
```

- No API, no keys, no webhook, nothing listening on the internet. The file moves only when the owner picks it.
- The Studio side ("Export for MHAP") belongs to the Studio app thread; this repo defines the format and accepts it.

## What syncs (totals only)

Format `mhap-business`, version 1. Allowed keys only; anything else is dropped.

| Key | Contents |
|---|---|
| `format`, `version`, `source`, `made`, `asOf`, `currency` | header (`currency` must be `CAD`) |
| `now` | `bank`, `owed` (clients owe), `overdue`, `pstOwing`, `gstOwing`, `mrr`, `personalGap` |
| `ytd` | `year`, `income`, `costs`, `profit` |
| `months[]` (≤ 24) | `ym`, `income`, `costs`, `profit`, `cashIn`, `cashOut` |
| `forecast[]` (≤ 12) | `ym`, `in`, `out`, `end` |
| `transfers[]` (≤ 500) | `d`, `kind` (`to-personal` / `to-business`), `amount`: owner draws and top-ups |
| `findings[]` (≤ 20) | `level` (`good` / `info` / `warn`), `text` (≤ 200 chars): Virtual CFO lines |
| `sha256` | SHA-256 of the canonical JSON of everything above (keys sorted) |

Never in the file: client or lead names, emails, phones, addresses, invoice lines, receipts, bank account numbers, logins. As a second guard, MHAP blanks anything in a finding that looks like an email, phone number or long digit run.

## Access control

- **Who sees the tab:** only the owner's login (`FAM_ADMIN`, the same check as family name editing). Other logins get no menu item, and `#business` says the page is not available.
- **Where data lives:** never in `S` (so it is not in the AI chat context, Setup export, family data or the undo stack).
  - *My private account row* (default, owner chose 2026-12-23): `user_data` doc `biz`, protected by the existing Row Level Security policy `own data` (only `auth.uid()` reads or writes its own rows). No SQL change.
  - *This device only*: `localStorage['mhap-biz-<uid>']`, never sent anywhere.
  - Switching moves the snapshot and deletes it from the other place. **Remove from MHAP** deletes both.
- The tab gate is UI; the real protection is that the data sits only in the owner's own row or browser.

## Checks on import

1. JSON parses, `format`/`version`/`currency` match, file under 1 MB.
2. `sha256` matches (a hand-edited or damaged file is refused).
3. Every number finite and within ±1 billion; dates `YYYY-MM-DD` / `YYYY-MM`; lists capped.
4. An older `made` than the one kept asks before replacing.
5. Strip contact-looking text from findings.

## What the tab shows

As-of date and source, cash in the business bank, clients owe (and overdue), PST and GST set aside, monthly care-plan revenue, year-to-date profit, a 12-month income/costs/profit table, the 12-month cash forecast, owner draws this year (money paid to personal) and money put in, and the CFO findings. A stale warning shows when the file is more than 35 days old.

## Tests (`tests/run18.py`)

Owner sees the tab and others don't; a good file imports and the numbers render; a tampered file (checksum), wrong format, wrong currency and extra contact fields are handled; findings are scrubbed; data stays out of `S` and the chat context; device and account storage both work and switching moves it; Remove clears both; older-file prompt.

## Not done here

- The Studio app's **Export for MHAP** button (other thread, same format).
- Signing the file with a key (would need key handling; the checksum catches damage, the owner-only import covers authorship).

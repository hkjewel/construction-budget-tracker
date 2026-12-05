# Construction Budget Tracker — Architecture

## Stack
Next.js (App Router) + Supabase (Postgres + RLS) + Vercel. Tailwind for UI.

## What we build now vs later
- **Now:** bill logging form, sector/vendor CRUD, dashboard with live budget math, bill list with edit/delete.
- **Next:** monthly per-sector and per-vendor reports, CSV export, search/filter on bill list.
- **Later:** auth + per-user isolation, AI-assisted bill entry from a photo or SMS, multi-project support.

## Key user-action flow (log a bill)
1. User opens app → sees dashboard with sector cards (budget / spent / remaining).
2. Taps "New Bill" → form: date, sector dropdown, vendor dropdown (or quick-add), item text, total amount, paid amount, due amount.
3. On submit → `bills` row inserted → `spent` and `remaining` for that sector are recomputed from the ledger (not stored separately) → sector card updates.
4. Bill appears in the recent bills list.

All budget math is derived: `spent = sum(paid_amount) where sector_id = X`; `remaining = budget − spent`. No cached totals to drift.

## Responsive nav shell
Left sidebar on desktop (Dashboard, Bills, Sectors, Vendors); collapses to hamburger menu on mobile. Current section highlighted.

## Layer plan
1. **Data layer** — Supabase tables for sectors, vendors, bills; all reads/writes through `lib/data/`.
2. **App logic** — server actions in `lib/actions/` for bill create/update/delete, sector/vendor CRUD.
3. **Smart features (later)** — `lib/ai/` for bill-entry assistance (photo parse, vendor suggestion). Off by default; core works without it.

## Why the core runs without AI
Budget remaining is a SQL sum of paid amounts minus the sector budget. No ML required. AI features are additive convenience, never the source of truth.

## Repo structure
```
lib/data/         # all DB reads/writes (sectors, vendors, bills)
lib/actions/      # server actions (createBill, updateBill, deleteBill, sector/vendor CRUD)
lib/ai/           # AI bill-entry helpers (later)
components/       # UI components per feature
app/               # routes: /, /bills, /sectors, /vendors
__tests__/         # tests beside features
```

## Module map
| Module | Responsibility | Data owned | Build order |
|---|---|---|---|
| **bills** | Core ledger: create/edit/delete a bill; compute spent/remaining per sector | `bills` table | 1st |
| **sectors** | Manage the 5 sectors + their approved budgets | `sectors` table | 1st (with bills) |
| **vendors** | Manage contractor/supplier list | `vendors` table | 2nd |
| **dashboard** | Sector cards with budget/spent/remaining; recent bills | reads `sectors` + `bills` | 1st (with bills) |
| **reports** | Monthly, per-sector, per-vendor summaries + CSV | reads `bills` | 3rd |

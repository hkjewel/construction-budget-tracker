# Construction Budget Tracker — Security

## Secret handling
- Supabase service key and anon key live in environment variables on Vercel — never in the repo, never in client code.
- No keys in frontend; all write paths go through server actions or Supabase client with RLS.

## Permission model
- **v1 (demo-first):** open read/write RLS policies — no login required. Seed data visible to anonymous visitors. Safe for a single builder previewing their own app.
- **Lock-down (later sprint):** every table scoped by `auth.uid() = user_id`. Only the owner sees their sectors, vendors, and bills. Family members each get their own login and their own data unless sharing is explicitly configured.
- Agent (when AI is added) inherits the logged-in user's permissions — it can only read/write what the user can. No service-key bypass for user-facing actions.

## Approved-tools rule
- Only named, reviewed server actions touch the database: `createBill`, `updateBill`, `deleteBill`, `createSector`, `updateSector`, `createVendor`, `updateVendor`.
- No raw `run_any` / arbitrary SQL execution from the client.
- AI tools (later) return drafts only; they never write directly to the ledger.

## Audit principle
Every bill create/edit/delete and budget change will be logged (audit table added at lock-down) with before/after values and actor identity. You can always reconstruct what happened to the ledger.

## Data-loss risk
Bill deletion is destructive and human-only. The plan includes soft considerations for later (undo window, audit trail) but v1 requires explicit confirmation on delete.

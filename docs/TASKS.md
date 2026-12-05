# Construction Budget Tracker — Tasks

## Sprint 1 — Core ledger engine (v1 functional)
**Goal:** Log a bill, see sector budget update instantly, on mobile. No login.
- [ ] Create Supabase tables: `sectors`, `vendors`, `bills` with seed data.
- [ ] `lib/data/` — `getSectors`, `getVendors`, `getBills`, `createBill`, `updateBill`, `deleteBill`, `createSector`, `updateSector`, `createVendor`, `updateVendor`.
- [ ] Dashboard page: 5 sector cards (budget / spent / remaining / % used) + recent bills list.
- [ ] New Bill form: date, sector dropdown, vendor dropdown (or quick-add), item, total, paid, due → save.
- [ ] Bill list with edit and delete (confirm on delete).
- [ ] Sector management: edit budget amount.
- [ ] Responsive sidebar nav (desktop) / hamburger (mobile).
- [ ] Handle empty states (no bills yet), loading states, error states.

**Definition of Done:** I can open the app on my phone with no login, tap New Bill, enter a 12,000৳ sanitary bill, save it, and see the Sanitary sector remaining budget drop by 12,000 instantly. I can edit and delete that bill. All five sectors show correct budget/spent/remaining.

## Sprint 2 — Vendor management + bill list polish
**Goal:** Full vendor CRUD and bill list filtering.
- [ ] Vendor pages: list, add, edit, delete.
- [ ] Bill list: filter by sector and vendor; sort by date/amount.
- [ ] Quick-add vendor inline in the bill form.
- [ ] Sector utilization warning (yellow ≥80%, red >100%).

**Definition of Done:** I can manage vendors from a dedicated page, filter bills by sector, and see color-coded warnings when a sector is near or over budget.

## Sprint 3 — Lock it down (auth + per-user RLS)
**Goal:** Only the owner sees their data.
- [ ] Supabase Auth: signup/login pages.
- [ ] Replace v1 open RLS policies with `auth.uid() = user_id` on sectors, vendors, bills.
- [ ] `user_id` populated on all new rows; existing seed rows assigned to first user.
- [ ] Audit log table + logging for bill create/edit/delete and budget changes.
- [ ] Redirect anonymous users to login (except a public demo landing).

**Definition of Done:** I log in, see only my sectors/vendors/bills. Another user sees none of my data. Audit log records every mutation.

## Sprint 4 — Reports + AI-assisted entry
**Goal:** Summaries and faster entry.
- [ ] Monthly report: total spent per sector per month.
- [ ] Per-vendor summary.
- [ ] CSV export of the full ledger.
- [ ] `lib/ai/` — parse bill photo to draft form fields (review before save).

**Definition of Done:** I can export the full ledger to CSV, see a monthly summary, and draft a bill from a photo.

## Gantt
```
Sprint 1: [==== DB + bills + dashboard ====]   ← v1 functional
Sprint 2:      [== vendors + filters ==]
Sprint 3:           [=== auth + RLS ===]
Sprint 4:                [== reports + AI ==]
```

# Construction Budget Tracker — PRD

## Problem
Every taka spent on a house build should be recorded once, against its sector and approved budget, on the day the bill is paid. Today bills live in a notebook, a phone gallery, and an Excel file updated weeks later — overruns are discovered when the money runs out, not at the bill.

## Target user
A family member (or a few) paying bills for a single house construction project. Replaces the manual ledger page and the Excel "until today" workbook. Avoids hiring a site accountant.

## Core objects
- **Sector** — a construction work category with an approved budget (Civil Construction Works, Sanitary Piping Works, Tiles Fitting Works, Electric Power Supply Connection, Other Works).
- **Vendor** — a contractor or supplier who bills against a sector.
- **Bill** — one ledger entry: date, sector, vendor, item description, total amount, amount paid, amount due.

## MVP (v1) — must-haves
- [ ] Log a bill in under a minute: date, sector, vendor, item, amount, paid/due — one form.
- [ ] Sector budget, spent, and remaining update instantly when a bill is saved.
- [ ] Dashboard showing all five sectors with budget / spent / remaining / % used.
- [ ] Edit and delete a bill.
- [ ] Add and edit a vendor.
- [ ] Add and edit a sector budget.
- [ ] Works on mobile (the phone is where bills are).

## Non-goals (v1)
- Bank or mobile-banking integration / auto-import.
- Receipt scanning / OCR.
- Multiple building projects (one project only).
- Contractor logins or multi-tenant accounts.
- Approval workflows for payments.

## Success criteria
**One concrete scenario:** On Monday I pay a sanitary contractor 12,000৳ for pipe fittings. I open the app on my phone, tap "New Bill", enter the date, pick "Sanitary Piping Works", pick the vendor, type "PVC pipe fittings — 2nd floor", enter 12,000 total / 12,000 paid / 0 due, and save. The Sanitary Piping sector instantly shows budget 150,000 / spent 87,000 / remaining 63,000. The whole entry took under a minute and I never opened Excel. By end of week every bill paid this week is in the ledger, and I can see remaining budget per sector without opening any other file.

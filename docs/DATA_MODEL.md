# Construction Budget Tracker — Data Model

## `sectors`
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| name | text | not null; unique |
| budget_amount | numeric(14,2) | not null; approved budget for this sector |
| sort_order | int | display order |
| user_id | uuid | nullable (owner-scoping at lock-down) |
| created_at | timestamptz | default now() |

RLS: v1 open read/write; lock-down → `auth.uid() = user_id`.

## `vendors`
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| name | text | not null |
| phone | text | nullable |
| notes | text | nullable |
| user_id | uuid | nullable |
| created_at | timestamptz | default now() |

RLS: v1 open; lock-down → `auth.uid() = user_id`.

## `bills`
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| sector_id | uuid | FK → sectors(id); not null |
| vendor_id | uuid | FK → vendors(id); nullable (cash/misc) |
| bill_date | date | not null; the day the bill was paid |
| item_description | text | not null; what was bought/done |
| total_amount | numeric(14,2) | not null; total billed |
| paid_amount | numeric(14,2) | not null default 0; amount paid so far |
| due_amount | numeric(14,2) | not null default 0; total − paid |
| notes | text | nullable |
| user_id | uuid | nullable |
| created_at | timestamptz | default now() |

**Derived values (never stored):**
- `sector_spent = sum(bills.paid_amount) where sector_id = X`
- `sector_remaining = sectors.budget_amount − sector_spent`

RLS: v1 open read/write; lock-down → `auth.uid() = user_id` on all three tables.

## AI fields (later)
If AI-assisted entry is added: `parsed_total numeric`, `source text`, `confidence numeric`, `review_status text default 'unreviewed'` on `bills`.

## Relationships
- `bills.sector_id` → `sectors.id` (many bills per sector)
- `bills.vendor_id` → `vendors.id` (many bills per vendor; nullable for cash purchases)

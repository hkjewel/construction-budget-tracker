-- Construction Budget Tracker — v1 schema (demo-first, no login required)

create table if not exists sectors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  budget_amount numeric(14,2) not null default 0,
  sort_order int not null default 0,
  user_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  notes text,
  user_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists bills (
  id uuid primary key default gen_random_uuid(),
  sector_id uuid not null references sectors(id) on delete cascade,
  vendor_id uuid references vendors(id) on delete set null,
  bill_date date not null,
  item_description text not null,
  total_amount numeric(14,2) not null default 0,
  paid_amount numeric(14,2) not null default 0,
  due_amount numeric(14,2) not null default 0,
  notes text,
  user_id uuid,
  created_at timestamptz not null default now()
);

alter table sectors enable row level security;
alter table vendors enable row level security;
alter table bills enable row level security;

drop policy if exists "sectors_v1_read" on sectors;
create policy "sectors_v1_read" on sectors for select using (true);
drop policy if exists "sectors_v1_write" on sectors;
create policy "sectors_v1_write" on sectors for all using (true) with check (true);

drop policy if exists "vendors_v1_read" on vendors;
create policy "vendors_v1_read" on vendors for select using (true);
drop policy if exists "vendors_v1_write" on vendors;
create policy "vendors_v1_write" on vendors for all using (true) with check (true);

drop policy if exists "bills_v1_read" on bills;
create policy "bills_v1_read" on bills for select using (true);
drop policy if exists "bills_v1_write" on bills;
create policy "bills_v1_write" on bills for all using (true) with check (true);

-- Seed: sectors
insert into sectors (id, name, budget_amount, sort_order) values
  ('a1111111-0000-0000-0000-000000000001', 'Civil Construction Works', 800000, 1),
  ('a1111111-0000-0000-0000-000000000002', 'Sanitary Piping Works', 150000, 2),
  ('a1111111-0000-0000-0000-000000000003', 'Tiles Fitting Works', 220000, 3),
  ('a1111111-0000-0000-0000-000000000004', 'Electric Power Supply Connection', 120000, 4),
  ('a1111111-0000-0000-0000-000000000005', 'Other Works', 80000, 5)
on conflict (name) do nothing;

-- Seed: vendors
insert into vendors (id, name, phone) values
  ('b2222222-0000-0000-0000-000000000001', 'Rahim Hardware', '01711-123456'),
  ('b2222222-0000-0000-0000-000000000002', 'Karim Steel & Cement', '01822-654321'),
  ('b2222222-0000-0000-0000-000000000003', 'Sajid Electric', '01933-112233'),
  ('b2222222-0000-0000-0000-000000000004', 'Tiles Plus Bangladesh', '01644-998877')
on conflict (id) do nothing;

-- Seed: bills
insert into bills (sector_id, vendor_id, bill_date, item_description, total_amount, paid_amount, due_amount) values
  ('a1111111-0000-0000-0000-000000000001', 'b2222222-0000-0000-0000-000000000002', '2025-01-05', 'Foundation RCC — 1st floor columns', 320000, 320000, 0),
  ('a1111111-0000-0000-0000-000000000001', 'b2222222-0000-0000-0000-000000000002', '2025-01-12', 'Brick work — 1st floor walls', 145000, 100000, 45000),
  ('a1111111-0000-0000-0000-000000000002', 'b2222222-0000-0000-0000-000000000001', '2025-01-10', 'PVC pipes — ground floor drainage', 45000, 30000, 15000),
  ('a1111111-0000-0000-0000-000000000003', 'b2222222-0000-0000-0000-000000000004', '2025-01-14', 'Floor tiles — living room 600 sqft', 78000, 78000, 0),
  ('a1111111-0000-0000-0000-000000000004', 'b2222222-0000-0000-0000-000000000003', '2025-01-08', 'Main breaker + wiring — ground floor', 35000, 35000, 0),
  ('a1111111-0000-0000-0000-000000000005', null, '2025-01-09', 'Site clearing and labor transport', 15000, 15000, 0);
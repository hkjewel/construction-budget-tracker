export type Sector = {
  id: string;
  name: string;
  budget_amount: number;
  sort_order: number;
};

export type SectorWithTotals = Sector & {
  spent: number; // sum(paid_amount) — derived, never stored
  billed: number; // sum(total_amount)
  due: number; // sum(due_amount)
  remaining: number; // budget − spent
  bill_count: number;
};

export type Vendor = {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
};

export type VendorWithTotals = Vendor & {
  billed: number;
  paid: number;
  due: number;
  bill_count: number;
};

export type Bill = {
  id: string;
  sector_id: string;
  vendor_id: string | null;
  bill_date: string;
  item_description: string;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  notes: string | null;
  created_at: string;
};

export type BillWithNames = Bill & {
  sector_name: string;
  vendor_name: string | null;
};

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

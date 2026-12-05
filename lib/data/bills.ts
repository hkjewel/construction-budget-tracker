import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Bill, BillWithNames } from "./types";

const SELECT =
  "id, sector_id, vendor_id, bill_date, item_description, total_amount, paid_amount, due_amount, notes, created_at, sectors(name), vendors(name)";

function toBill(r: Record<string, unknown>): BillWithNames {
  const sector = r.sectors as { name: string } | null;
  const vendor = r.vendors as { name: string } | null;
  return {
    id: r.id as string,
    sector_id: r.sector_id as string,
    vendor_id: (r.vendor_id as string) ?? null,
    bill_date: r.bill_date as string,
    item_description: r.item_description as string,
    total_amount: Number(r.total_amount),
    paid_amount: Number(r.paid_amount),
    due_amount: Number(r.due_amount),
    notes: (r.notes as string) ?? null,
    created_at: r.created_at as string,
    sector_name: sector?.name ?? "—",
    vendor_name: vendor?.name ?? null,
  };
}

export type BillSort = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

export async function getBills(
  opts: { sectorId?: string; vendorId?: string; sort?: BillSort; limit?: number; q?: string } = {},
): Promise<BillWithNames[]> {
  const supabase = await createClient();
  let query = supabase.from("bills").select(SELECT);
  if (opts.sectorId) query = query.eq("sector_id", opts.sectorId);
  if (opts.vendorId === "none") query = query.is("vendor_id", null);
  else if (opts.vendorId) query = query.eq("vendor_id", opts.vendorId);
  if (opts.q) query = query.ilike("item_description", `%${opts.q.replace(/[%_]/g, "")}%`);

  switch (opts.sort ?? "date_desc") {
    case "date_asc":
      query = query.order("bill_date", { ascending: true }).order("created_at", { ascending: true });
      break;
    case "amount_desc":
      query = query.order("total_amount", { ascending: false });
      break;
    case "amount_asc":
      query = query.order("total_amount", { ascending: true });
      break;
    default:
      query = query.order("bill_date", { ascending: false }).order("created_at", { ascending: false });
  }
  if (opts.limit) query = query.limit(opts.limit);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => toBill(r as Record<string, unknown>));
}

export async function getBill(id: string): Promise<BillWithNames | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("bills").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toBill(data as Record<string, unknown>) : null;
}

export type BillWrite = Omit<Bill, "id" | "created_at">;

export async function insertBill(input: BillWrite): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("bills").insert(input).select("id").single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function patchBill(id: string, input: BillWrite) {
  const supabase = await createClient();
  const { error } = await supabase.from("bills").update(input).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function removeBill(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("bills").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

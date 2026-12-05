import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Sector, SectorWithTotals } from "./types";

function toSector(r: Record<string, unknown>): Sector {
  return {
    id: r.id as string,
    name: r.name as string,
    budget_amount: Number(r.budget_amount),
    sort_order: Number(r.sort_order ?? 0),
  };
}

export async function getSectors(): Promise<Sector[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sectors")
    .select("id, name, budget_amount, sort_order")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  return (data ?? []).map(toSector);
}

/** Sectors with spent/remaining derived from the ledger (bills.paid_amount). */
export async function getSectorsWithTotals(): Promise<SectorWithTotals[]> {
  const supabase = await createClient();
  const [sectorsRes, billsRes] = await Promise.all([
    supabase.from("sectors").select("id, name, budget_amount, sort_order").order("sort_order").order("name"),
    supabase.from("bills").select("sector_id, total_amount, paid_amount, due_amount"),
  ]);
  if (sectorsRes.error) throw new Error(sectorsRes.error.message);
  if (billsRes.error) throw new Error(billsRes.error.message);

  const sums = new Map<string, { spent: number; billed: number; due: number; n: number }>();
  for (const b of billsRes.data ?? []) {
    const s = sums.get(b.sector_id) ?? { spent: 0, billed: 0, due: 0, n: 0 };
    s.spent += Number(b.paid_amount);
    s.billed += Number(b.total_amount);
    s.due += Number(b.due_amount);
    s.n += 1;
    sums.set(b.sector_id, s);
  }

  return (sectorsRes.data ?? []).map((r) => {
    const sector = toSector(r);
    const s = sums.get(sector.id) ?? { spent: 0, billed: 0, due: 0, n: 0 };
    return {
      ...sector,
      spent: s.spent,
      billed: s.billed,
      due: s.due,
      remaining: sector.budget_amount - s.spent,
      bill_count: s.n,
    };
  });
}

export async function getSector(id: string): Promise<Sector | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sectors")
    .select("id, name, budget_amount, sort_order")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toSector(data) : null;
}

export async function insertSector(input: { name: string; budget_amount: number; sort_order: number }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("sectors").insert(input).select("id").single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function patchSector(
  id: string,
  input: { name: string; budget_amount: number; sort_order: number },
) {
  const supabase = await createClient();
  const { error } = await supabase.from("sectors").update(input).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function countBillsInSector(id: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("bills")
    .select("id", { count: "exact", head: true })
    .eq("sector_id", id);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function removeSector(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("sectors").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

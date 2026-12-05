import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Vendor, VendorWithTotals } from "./types";

export async function getVendors(): Promise<Vendor[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vendors")
    .select("id, name, phone, notes")
    .order("name");
  if (error) throw new Error(error.message);
  return (data ?? []) as Vendor[];
}

export async function getVendorsWithTotals(): Promise<VendorWithTotals[]> {
  const supabase = await createClient();
  const [vRes, bRes] = await Promise.all([
    supabase.from("vendors").select("id, name, phone, notes").order("name"),
    supabase.from("bills").select("vendor_id, total_amount, paid_amount, due_amount").not("vendor_id", "is", null),
  ]);
  if (vRes.error) throw new Error(vRes.error.message);
  if (bRes.error) throw new Error(bRes.error.message);
  const sums = new Map<string, { billed: number; paid: number; due: number; n: number }>();
  for (const b of bRes.data ?? []) {
    const s = sums.get(b.vendor_id as string) ?? { billed: 0, paid: 0, due: 0, n: 0 };
    s.billed += Number(b.total_amount);
    s.paid += Number(b.paid_amount);
    s.due += Number(b.due_amount);
    s.n += 1;
    sums.set(b.vendor_id as string, s);
  }
  return (vRes.data ?? []).map((v) => {
    const s = sums.get(v.id) ?? { billed: 0, paid: 0, due: 0, n: 0 };
    return { ...(v as Vendor), billed: s.billed, paid: s.paid, due: s.due, bill_count: s.n };
  });
}

export async function insertVendor(input: { name: string; phone: string | null; notes: string | null }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("vendors").insert(input).select("id, name, phone, notes").single();
  if (error) throw new Error(error.message);
  return data as Vendor;
}

export async function patchVendor(id: string, input: { name: string; phone: string | null; notes: string | null }) {
  const supabase = await createClient();
  const { error } = await supabase.from("vendors").update(input).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function removeVendor(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("vendors").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

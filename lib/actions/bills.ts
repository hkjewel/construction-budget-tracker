"use server";

import { revalidatePath } from "next/cache";
import { insertBill, patchBill, removeBill, type BillWrite } from "@/lib/data/bills";
import type { Result } from "@/lib/data/types";

export type BillInput = {
  bill_date: string;
  sector_id: string;
  vendor_id: string | null;
  item_description: string;
  total_amount: number;
  paid_amount: number;
  notes: string | null;
};

const UUID = /^[0-9a-f-]{36}$/i;

function validate(input: BillInput): Result<BillWrite> {
  const item = (input.item_description ?? "").trim();
  const total = Number(input.total_amount);
  const paid = Number(input.paid_amount);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.bill_date ?? "")) return { ok: false, error: "Pick the date the bill was paid." };
  if (!UUID.test(input.sector_id ?? "")) return { ok: false, error: "Pick a sector." };
  if (input.vendor_id && !UUID.test(input.vendor_id)) return { ok: false, error: "Pick a valid vendor." };
  if (!item) return { ok: false, error: "Describe what was bought or done." };
  if (!Number.isFinite(total) || total < 0) return { ok: false, error: "Total amount must be 0 or more." };
  if (!Number.isFinite(paid) || paid < 0) return { ok: false, error: "Paid amount must be 0 or more." };
  if (paid > total) return { ok: false, error: "Paid can't be more than the total." };
  return {
    ok: true,
    data: {
      bill_date: input.bill_date,
      sector_id: input.sector_id,
      vendor_id: input.vendor_id || null,
      item_description: item.slice(0, 500),
      total_amount: round2(total),
      paid_amount: round2(paid),
      due_amount: round2(total - paid),
      notes: input.notes?.trim() ? input.notes.trim().slice(0, 1000) : null,
    },
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function refresh() {
  revalidatePath("/", "layout");
}

export async function createBill(input: BillInput): Promise<Result<{ id: string }>> {
  const v = validate(input);
  if (!v.ok) return v;
  try {
    const id = await insertBill(v.data);
    refresh();
    return { ok: true, data: { id } };
  } catch (e) {
    return { ok: false, error: `Could not save the bill: ${(e as Error).message}` };
  }
}

export async function updateBill(id: string, input: BillInput): Promise<Result> {
  if (!UUID.test(id)) return { ok: false, error: "Unknown bill." };
  const v = validate(input);
  if (!v.ok) return v;
  try {
    await patchBill(id, v.data);
    refresh();
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: `Could not save the bill: ${(e as Error).message}` };
  }
}

export async function deleteBill(id: string): Promise<Result> {
  if (!UUID.test(id)) return { ok: false, error: "Unknown bill." };
  try {
    await removeBill(id);
    refresh();
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: `Could not delete the bill: ${(e as Error).message}` };
  }
}

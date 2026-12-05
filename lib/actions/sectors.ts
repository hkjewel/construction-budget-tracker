"use server";

import { revalidatePath } from "next/cache";
import { countBillsInSector, insertSector, patchSector, removeSector } from "@/lib/data/sectors";
import type { Result } from "@/lib/data/types";

export type SectorInput = { name: string; budget_amount: number; sort_order: number };

const UUID = /^[0-9a-f-]{36}$/i;

function validate(input: SectorInput): Result<SectorInput> {
  const name = (input.name ?? "").trim();
  const budget = Number(input.budget_amount);
  const sort = Math.trunc(Number(input.sort_order) || 0);
  if (!name) return { ok: false, error: "Sector name is required." };
  if (!Number.isFinite(budget) || budget < 0) return { ok: false, error: "Budget must be 0 or more." };
  return { ok: true, data: { name: name.slice(0, 120), budget_amount: Math.round(budget * 100) / 100, sort_order: sort } };
}

function friendly(e: unknown) {
  const msg = (e as Error).message ?? "";
  if (msg.includes("duplicate key")) return "A sector with that name already exists.";
  return msg;
}

export async function createSector(input: SectorInput): Promise<Result<{ id: string }>> {
  const v = validate(input);
  if (!v.ok) return v;
  try {
    const id = await insertSector(v.data);
    revalidatePath("/", "layout");
    return { ok: true, data: { id } };
  } catch (e) {
    return { ok: false, error: `Could not add the sector: ${friendly(e)}` };
  }
}

export async function updateSector(id: string, input: SectorInput): Promise<Result> {
  if (!UUID.test(id)) return { ok: false, error: "Unknown sector." };
  const v = validate(input);
  if (!v.ok) return v;
  try {
    await patchSector(id, v.data);
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: `Could not save the sector: ${friendly(e)}` };
  }
}

/** Only empty sectors can be deleted — deleting one with bills would wipe ledger history. */
export async function deleteSector(id: string): Promise<Result> {
  if (!UUID.test(id)) return { ok: false, error: "Unknown sector." };
  try {
    const n = await countBillsInSector(id);
    if (n > 0) {
      return { ok: false, error: `This sector has ${n} bill${n === 1 ? "" : "s"}. Move or delete them first.` };
    }
    await removeSector(id);
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: `Could not delete the sector: ${friendly(e)}` };
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { insertVendor, patchVendor, removeVendor } from "@/lib/data/vendors";
import type { Result, Vendor } from "@/lib/data/types";

export type VendorInput = { name: string; phone?: string | null; notes?: string | null };

const UUID = /^[0-9a-f-]{36}$/i;

function clean(input: VendorInput): Result<{ name: string; phone: string | null; notes: string | null }> {
  const name = (input.name ?? "").trim();
  if (!name) return { ok: false, error: "Vendor name is required." };
  return {
    ok: true,
    data: {
      name: name.slice(0, 120),
      phone: input.phone?.trim() ? input.phone.trim().slice(0, 40) : null,
      notes: input.notes?.trim() ? input.notes.trim().slice(0, 500) : null,
    },
  };
}

export async function createVendor(input: VendorInput): Promise<Result<Vendor>> {
  const v = clean(input);
  if (!v.ok) return v;
  try {
    const vendor = await insertVendor(v.data);
    revalidatePath("/", "layout");
    return { ok: true, data: vendor };
  } catch (e) {
    return { ok: false, error: `Could not add the vendor: ${(e as Error).message}` };
  }
}

export async function updateVendor(id: string, input: VendorInput): Promise<Result> {
  if (!UUID.test(id)) return { ok: false, error: "Unknown vendor." };
  const v = clean(input);
  if (!v.ok) return v;
  try {
    await patchVendor(id, v.data);
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: `Could not save the vendor: ${(e as Error).message}` };
  }
}

/** Bills keep their amounts; their vendor becomes "Cash / no vendor" (FK on delete set null). */
export async function deleteVendor(id: string): Promise<Result> {
  if (!UUID.test(id)) return { ok: false, error: "Unknown vendor." };
  try {
    await removeVendor(id);
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: `Could not delete the vendor: ${(e as Error).message}` };
  }
}

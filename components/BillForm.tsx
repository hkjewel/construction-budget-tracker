"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createBill, deleteBill, updateBill, type BillInput } from "@/lib/actions/bills";
import { createVendor } from "@/lib/actions/vendors";
import type { Bill, Sector, Vendor } from "@/lib/data/types";
import { taka } from "@/lib/format";

const NETWORK_ERROR = "Could not save. Check your connection and try again.";

export default function BillForm({
  sectors,
  vendors: initialVendors,
  bill,
  defaultDate,
  defaultSectorId,
}: {
  sectors: Sector[];
  vendors: Vendor[];
  bill?: Bill;
  defaultDate: string;
  defaultSectorId?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [vendors, setVendors] = useState(initialVendors);

  const [date, setDate] = useState(bill?.bill_date ?? defaultDate);
  const [sectorId, setSectorId] = useState(bill?.sector_id ?? defaultSectorId ?? "");
  const [vendorId, setVendorId] = useState(bill?.vendor_id ?? "");
  const [item, setItem] = useState(bill?.item_description ?? "");
  const [total, setTotal] = useState(bill ? String(bill.total_amount) : "");
  const [paid, setPaid] = useState(bill ? String(bill.paid_amount) : "");
  const [paidTouched, setPaidTouched] = useState(!!bill);
  const [notes, setNotes] = useState(bill?.notes ?? "");

  const [addingVendor, setAddingVendor] = useState(false);
  const [newVendor, setNewVendor] = useState("");
  const [newVendorPhone, setNewVendorPhone] = useState("");
  const [vendorBusy, setVendorBusy] = useState(false);

  const totalN = Number(total || 0);
  const paidN = Number(paid || 0);
  const due = useMemo(() => Math.round((totalN - paidN) * 100) / 100, [totalN, paidN]);

  function onTotalChange(v: string) {
    setTotal(v);
    // Most bills are paid in full on the day — mirror total into paid until the user edits paid.
    if (!paidTouched) setPaid(v);
  }

  async function addVendor() {
    if (!newVendor.trim()) return;
    setVendorBusy(true);
    setError(null);
    try {
      const r = await createVendor({ name: newVendor, phone: newVendorPhone });
      if (!r.ok) return setError(r.error);
      setVendors((vs) => [...vs, r.data].sort((a, b) => a.name.localeCompare(b.name)));
      setVendorId(r.data.id);
      setNewVendor("");
      setNewVendorPhone("");
      setAddingVendor(false);
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setVendorBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (paidN > totalN) return setError("Paid can't be more than the total.");
    const input: BillInput = {
      bill_date: date,
      sector_id: sectorId,
      vendor_id: vendorId || null,
      item_description: item,
      total_amount: totalN,
      paid_amount: paidN,
      notes,
    };
    startTransition(async () => {
      try {
        const r = bill ? await updateBill(bill.id, input) : await createBill(input);
        if (!r.ok) return setError(r.error);
        router.push(`/?saved=${sectorId}`);
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  function remove() {
    if (!bill) return;
    if (!window.confirm(`Delete "${bill.item_description}" (${taka(bill.total_amount)})? This can't be undone.`)) return;
    setError(null);
    startTransition(async () => {
      try {
        const r = await deleteBill(bill.id);
        if (!r.ok) return setError(r.error);
        router.push(`/?deleted=${bill.sector_id}`);
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-4 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bill_date" className="label">Date paid</label>
          <input id="bill_date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="input" />
        </div>
        <div>
          <label htmlFor="sector" className="label">Sector</label>
          <select id="sector" required value={sectorId} onChange={(e) => setSectorId(e.target.value)} className="input">
            <option value="" disabled>Choose a sector…</option>
            {sectors.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="vendor" className="label">Vendor</label>
          {!addingVendor && (
            <button type="button" onClick={() => setAddingVendor(true)} className="mb-1 text-sm font-medium text-emerald-700 hover:underline">
              + Add vendor
            </button>
          )}
        </div>
        <select id="vendor" value={vendorId} onChange={(e) => setVendorId(e.target.value)} className="input">
          <option value="">Cash / no vendor</option>
          {vendors.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
        {addingVendor && (
          <div className="mt-2 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                aria-label="New vendor name"
                placeholder="Vendor name"
                value={newVendor}
                onChange={(e) => setNewVendor(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addVendor();
                  }
                }}
                className="input"
                autoFocus
              />
              <input
                aria-label="New vendor phone"
                placeholder="Phone (optional)"
                inputMode="tel"
                value={newVendorPhone}
                onChange={(e) => setNewVendorPhone(e.target.value)}
                className="input"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={addVendor} disabled={vendorBusy || !newVendor.trim()} className="btn-primary">
                {vendorBusy ? "Adding…" : "Save vendor"}
              </button>
              <button type="button" onClick={() => setAddingVendor(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="item" className="label">Item / work done</label>
        <input
          id="item"
          required
          placeholder="e.g. PVC pipe fittings — 2nd floor"
          value={item}
          onChange={(e) => setItem(e.target.value)}
          className="input"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="total" className="label">Total (৳)</label>
          <input
            id="total"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            required
            value={total}
            onChange={(e) => onTotalChange(e.target.value)}
            className="input tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="paid" className="label">Paid (৳)</label>
          <input
            id="paid"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            required
            value={paid}
            onChange={(e) => {
              setPaidTouched(true);
              setPaid(e.target.value);
            }}
            className="input tabular-nums"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <span className="label">Due (৳)</span>
          <output
            id="due"
            aria-live="polite"
            className={`block rounded-lg border px-3 py-2.5 text-base tabular-nums ${
              due < 0 ? "border-red-300 bg-red-50 text-red-700" : due > 0 ? "border-amber-200 bg-amber-50 text-amber-800" : "border-stone-200 bg-stone-50 text-stone-700"
            }`}
          >
            {taka(due)}
          </output>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="label">Notes <span className="font-normal text-stone-400">(optional)</span></label>
        <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="input" />
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button type="submit" disabled={pending} className="btn-primary min-w-32 flex-1 py-3 text-base sm:flex-none">
          {pending ? "Saving…" : bill ? "Save changes" : "Save bill"}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary py-3">
          Cancel
        </button>
        {bill && (
          <button type="button" onClick={remove} disabled={pending} className="btn-danger ml-auto py-3">
            Delete bill
          </button>
        )}
      </div>
    </form>
  );
}

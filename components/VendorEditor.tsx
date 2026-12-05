"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createVendor, deleteVendor, updateVendor } from "@/lib/actions/vendors";
import type { VendorWithTotals } from "@/lib/data/types";
import { taka } from "@/lib/format";

const NETWORK_ERROR = "Could not save. Check your connection and try again.";

function Fields({
  id,
  name,
  phone,
  notes,
  setName,
  setPhone,
  setNotes,
}: {
  id: string;
  name: string;
  phone: string;
  notes: string;
  setName: (v: string) => void;
  setPhone: (v: string) => void;
  setNotes: (v: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div>
        <label className="label" htmlFor={`vname-${id}`}>Name</label>
        <input id={`vname-${id}`} required value={name} onChange={(e) => setName(e.target.value)} className="input" />
      </div>
      <div>
        <label className="label" htmlFor={`vphone-${id}`}>Phone</label>
        <input id={`vphone-${id}`} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
      </div>
      <div>
        <label className="label" htmlFor={`vnotes-${id}`}>Notes</label>
        <input id={`vnotes-${id}`} value={notes} onChange={(e) => setNotes(e.target.value)} className="input" />
      </div>
    </div>
  );
}

export function VendorRow({ v }: { v: VendorWithTotals }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(v.name);
  const [phone, setPhone] = useState(v.phone ?? "");
  const [notes, setNotes] = useState(v.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      try {
        const r = await updateVendor(v.id, { name, phone, notes });
        if (!r.ok) return setError(r.error);
        setEditing(false);
        router.refresh();
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  function remove() {
    const extra = v.bill_count > 0 ? ` Its ${v.bill_count} bill${v.bill_count === 1 ? "" : "s"} will stay in the ledger as "Cash / no vendor".` : "";
    if (!window.confirm(`Delete vendor "${v.name}"?${extra}`)) return;
    setError(null);
    start(async () => {
      try {
        const r = await deleteVendor(v.id);
        if (!r.ok) return setError(r.error);
        router.refresh();
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  if (editing) {
    return (
      <li className="px-4 py-3">
        <form onSubmit={save} className="space-y-3">
          <Fields id={v.id} {...{ name, phone, notes, setName, setPhone, setNotes }} />
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save"}</button>
            <button type="button" onClick={() => { setEditing(false); setError(null); }} className="btn-secondary">Cancel</button>
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </form>
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3" data-vendor={v.name}>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{v.name}</p>
        <p className="text-xs text-stone-500">
          {v.phone ? <a href={`tel:${v.phone}`} className="hover:underline">{v.phone}</a> : "No phone"}
          {v.notes && <> · {v.notes}</>}
        </p>
        <p className="text-xs text-stone-500">
          <Link href={`/bills?vendor=${v.id}`} className="hover:underline">
            {v.bill_count} bill{v.bill_count === 1 ? "" : "s"}
          </Link>{" "}
          · billed <span className="tabular-nums">{taka(v.billed)}</span> · paid <span className="tabular-nums">{taka(v.paid)}</span>
          {v.due > 0 && <> · <span className="tabular-nums text-amber-700">{taka(v.due)} due</span></>}
        </p>
        {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => setEditing(true)} className="btn-secondary">Edit</button>
        <button type="button" onClick={remove} disabled={pending} className="btn-danger">Delete</button>
      </div>
    </li>
  );
}

export function AddVendor() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      try {
        const r = await createVendor({ name, phone, notes });
        if (!r.ok) return setError(r.error);
        setName("");
        setPhone("");
        setNotes("");
        router.refresh();
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  return (
    <form onSubmit={add} className="card space-y-3 p-4">
      <h2 className="font-semibold">Add a vendor</h2>
      <Fields id="new" {...{ name, phone, notes, setName, setPhone, setNotes }} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Adding…" : "Add vendor"}</button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}

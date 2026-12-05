"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createSector, deleteSector, updateSector } from "@/lib/actions/sectors";
import type { SectorWithTotals } from "@/lib/data/types";
import { pctLabel, taka, utilization } from "@/lib/format";

const NETWORK_ERROR = "Could not save. Check your connection and try again.";

export function SectorRow({ s }: { s: SectorWithTotals }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(s.name);
  const [budget, setBudget] = useState(String(s.budget_amount));
  const [order, setOrder] = useState(String(s.sort_order));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { pct, level } = utilization(s.spent, s.budget_amount);

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const newBudget = Number(budget);
    if (newBudget !== s.budget_amount && !window.confirm(`Change the approved budget for ${s.name} from ${taka(s.budget_amount)} to ${taka(newBudget)}?`)) return;
    start(async () => {
      try {
        const r = await updateSector(s.id, { name, budget_amount: newBudget, sort_order: Number(order) });
        if (!r.ok) return setError(r.error);
        setEditing(false);
        router.refresh();
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  function remove() {
    if (!window.confirm(`Delete the sector "${s.name}"?`)) return;
    setError(null);
    start(async () => {
      try {
        const r = await deleteSector(s.id);
        if (!r.ok) return setError(r.error);
        router.refresh();
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  if (!editing) {
    return (
      <li className="flex flex-wrap items-center gap-3 px-4 py-3" data-sector={s.name}>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{s.name}</p>
          <p className="text-xs text-stone-500">
            Budget <span className="tabular-nums" data-field="budget">{taka(s.budget_amount)}</span> · spent{" "}
            <span className="tabular-nums">{taka(s.spent)}</span> · remaining{" "}
            <span className={`tabular-nums ${s.remaining < 0 ? "text-red-600" : ""}`}>{taka(s.remaining)}</span> ·{" "}
            <span className={level === "over" ? "text-red-600" : level === "warning" ? "text-amber-700" : ""}>{pctLabel(pct)}</span>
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

  return (
    <li className="px-4 py-3">
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-[1fr_10rem_5rem_auto] sm:items-end">
        <div>
          <label className="label" htmlFor={`name-${s.id}`}>Name</label>
          <input id={`name-${s.id}`} required value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label" htmlFor={`budget-${s.id}`}>Budget (৳)</label>
          <input id={`budget-${s.id}`} type="number" min="0" step="0.01" inputMode="decimal" required value={budget} onChange={(e) => setBudget(e.target.value)} className="input tabular-nums" />
        </div>
        <div>
          <label className="label" htmlFor={`order-${s.id}`}>Order</label>
          <input id={`order-${s.id}`} type="number" step="1" value={order} onChange={(e) => setOrder(e.target.value)} className="input" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save"}</button>
          <button type="button" onClick={() => { setEditing(false); setError(null); }} className="btn-secondary">Cancel</button>
        </div>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </li>
  );
}

export function AddSector({ nextOrder }: { nextOrder: number }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      try {
        const r = await createSector({ name, budget_amount: Number(budget), sort_order: nextOrder });
        if (!r.ok) return setError(r.error);
        setName("");
        setBudget("");
        router.refresh();
      } catch {
        setError(NETWORK_ERROR);
      }
    });
  }

  return (
    <form onSubmit={add} className="card space-y-3 p-4">
      <h2 className="font-semibold">Add a sector</h2>
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="new-sector-name">Name</label>
          <input id="new-sector-name" required placeholder="e.g. Painting Works" value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="new-sector-budget">Budget (৳)</label>
          <input id="new-sector-budget" type="number" min="0" step="0.01" inputMode="decimal" required value={budget} onChange={(e) => setBudget(e.target.value)} className="input tabular-nums" />
        </div>
        <button type="submit" disabled={pending} className="btn-primary">{pending ? "Adding…" : "Add sector"}</button>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}

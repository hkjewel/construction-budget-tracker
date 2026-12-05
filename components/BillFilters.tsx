"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Sector, Vendor } from "@/lib/data/types";

export default function BillFilters({ sectors, vendors }: { sectors: Sector[]; vendors: Vendor[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  function set(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  // Debounced search on item text
  useEffect(() => {
    if ((params.get("q") ?? "") === q) return;
    const t = setTimeout(() => set("q", q.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const active = params.get("sector") || params.get("vendor") || params.get("q");

  return (
    <div className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
      <input
        aria-label="Search item"
        placeholder="Search item…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="input"
      />
      <select aria-label="Filter by sector" value={params.get("sector") ?? ""} onChange={(e) => set("sector", e.target.value)} className="input">
        <option value="">All sectors</option>
        {sectors.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      <select aria-label="Filter by vendor" value={params.get("vendor") ?? ""} onChange={(e) => set("vendor", e.target.value)} className="input">
        <option value="">All vendors</option>
        <option value="none">Cash / no vendor</option>
        {vendors.map((v) => (
          <option key={v.id} value={v.id}>{v.name}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <select aria-label="Sort" value={params.get("sort") ?? "date_desc"} onChange={(e) => set("sort", e.target.value === "date_desc" ? "" : e.target.value)} className="input">
          <option value="date_desc">Newest first</option>
          <option value="date_asc">Oldest first</option>
          <option value="amount_desc">Largest amount</option>
          <option value="amount_asc">Smallest amount</option>
        </select>
        {active && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              router.replace(pathname, { scroll: false });
            }}
            className="btn-secondary shrink-0"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

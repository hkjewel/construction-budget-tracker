import Link from "next/link";
import type { SectorWithTotals } from "@/lib/data/types";
import { pctLabel, taka, utilization } from "@/lib/format";

const BAR = { ok: "bg-emerald-500", warning: "bg-amber-400", over: "bg-red-500" } as const;
const BADGE = {
  ok: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  over: "bg-red-50 text-red-700",
} as const;
const LABEL = { ok: "On track", warning: "Near budget", over: "Over budget" } as const;

export default function SectorCard({ s, highlight }: { s: SectorWithTotals; highlight?: boolean }) {
  const { pct, level } = utilization(s.spent, s.budget_amount);
  return (
    <Link
      href={`/bills?sector=${s.id}`}
      data-sector={s.name}
      className={`card block p-4 transition hover:border-emerald-300 ${
        highlight ? "ring-2 ring-emerald-500 ring-offset-2" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug text-stone-900">{s.name}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[level]}`}>
          {LABEL[level]}
        </span>
      </div>

      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-100" aria-hidden>
        <div className={`h-full ${BAR[level]}`} style={{ width: `${Math.min(100, Number.isFinite(pct) ? pct : 100)}%` }} />
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-xs text-stone-500">Budget</dt>
          <dd className="font-medium tabular-nums" data-field="budget">{taka(s.budget_amount)}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Spent</dt>
          <dd className="font-medium tabular-nums" data-field="spent">{taka(s.spent)}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Remaining</dt>
          <dd
            className={`font-semibold tabular-nums ${s.remaining < 0 ? "text-red-600" : "text-emerald-700"}`}
            data-field="remaining"
          >
            {taka(s.remaining)}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-stone-500">
        {pctLabel(pct)} used · {s.bill_count} bill{s.bill_count === 1 ? "" : "s"}
        {s.due > 0 && <> · <span className="text-amber-700">{taka(s.due)} still due</span></>}
      </p>
    </Link>
  );
}

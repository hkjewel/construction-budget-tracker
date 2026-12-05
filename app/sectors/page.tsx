import { AddSector, SectorRow } from "@/components/SectorEditor";
import { getSectorsWithTotals } from "@/lib/data/sectors";
import { taka } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SectorsPage() {
  const sectors = await getSectorsWithTotals();
  const budget = sectors.reduce((a, s) => a + s.budget_amount, 0);
  const nextOrder = sectors.reduce((m, s) => Math.max(m, s.sort_order), 0) + 1;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="h1">Sectors</h1>
        <p className="text-sm text-stone-500">
          Approved budget per work category · total <strong className="tabular-nums">{taka(budget)}</strong>
        </p>
      </div>
      {sectors.length === 0 ? (
        <div className="card p-6 text-center text-sm text-stone-500">No sectors yet — add one below.</div>
      ) : (
        <ul className="card divide-y divide-stone-100">
          {sectors.map((s) => (
            <SectorRow key={`${s.id}-${s.budget_amount}-${s.name}-${s.sort_order}`} s={s} />
          ))}
        </ul>
      )}
      <AddSector nextOrder={nextOrder} />
      <p className="text-xs text-stone-500">
        Spent and remaining are always calculated from the bills ledger. A sector can only be deleted once it has no bills.
      </p>
    </div>
  );
}

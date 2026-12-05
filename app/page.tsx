import Link from "next/link";
import BillList from "@/components/BillList";
import SectorCard from "@/components/SectorCard";
import { getBills } from "@/lib/data/bills";
import { getSectorsWithTotals } from "@/lib/data/sectors";
import { pctLabel, taka, utilization } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const [sectors, recent] = await Promise.all([getSectorsWithTotals(), getBills({ limit: 8 })]);

  const budget = sectors.reduce((a, s) => a + s.budget_amount, 0);
  const spent = sectors.reduce((a, s) => a + s.spent, 0);
  const due = sectors.reduce((a, s) => a + s.due, 0);
  const remaining = budget - spent;
  const { pct, level } = utilization(spent, budget);
  const savedSector = sectors.find((s) => s.id === saved);
  const deletedSector = sectors.find((s) => s.id === deleted);
  const flagged = sectors.filter((s) => utilization(s.spent, s.budget_amount).level !== "ok");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="h1">Dashboard</h1>
          <p className="text-sm text-stone-500">Budget, spent and remaining for every sector.</p>
        </div>
        <Link href="/bills/new" className="btn-primary hidden md:inline-flex">
          + New Bill
        </Link>
      </div>

      {savedSector && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          ✓ Bill saved. <strong>{savedSector.name}</strong>: budget {taka(savedSector.budget_amount)} / spent{" "}
          {taka(savedSector.spent)} / remaining <strong>{taka(savedSector.remaining)}</strong>
        </div>
      )}
      {deletedSector && (
        <div role="status" className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
          Bill deleted. <strong>{deletedSector.name}</strong> now has {taka(deletedSector.remaining)} remaining.
        </div>
      )}

      {/* Project totals */}
      <section className="card grid grid-cols-2 gap-4 p-4 sm:grid-cols-4">
        <Stat label="Total budget" value={taka(budget)} />
        <Stat label="Spent (paid)" value={taka(spent)} sub={`${pctLabel(pct)} of budget`} />
        <Stat
          label="Remaining"
          value={taka(remaining)}
          tone={remaining < 0 ? "text-red-600" : level === "warning" ? "text-amber-700" : "text-emerald-700"}
        />
        <Stat label="Still due to vendors" value={taka(due)} tone={due > 0 ? "text-amber-700" : undefined} />
      </section>

      {flagged.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          ⚠ {flagged.map((s) => s.name).join(", ")} {flagged.length === 1 ? "is" : "are"} at 80% of budget or more.
        </div>
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">Sectors</h2>
        {sectors.length === 0 ? (
          <div className="card p-6 text-center text-sm text-stone-500">
            No sectors yet. <Link href="/sectors" className="font-medium text-emerald-700 underline">Add a sector</Link> to start.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sectors.map((s) => (
              <SectorCard key={s.id} s={s} highlight={s.id === saved} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Recent bills</h2>
          <Link href="/bills" className="text-sm font-medium text-emerald-700 hover:underline">
            All bills →
          </Link>
        </div>
        <BillList
          bills={recent}
          empty={
            <>
              No bills yet. <Link href="/bills/new" className="font-medium text-emerald-700 underline">Log your first bill.</Link>
            </>
          }
        />
      </section>

      {/* Mobile floating New Bill */}
      <Link
        href="/bills/new"
        className="fixed inset-x-4 bottom-4 z-20 rounded-xl bg-emerald-600 py-3.5 text-center text-base font-semibold text-white shadow-lg md:hidden"
      >
        + New Bill
      </Link>
    </div>
  );
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div>
      <p className="text-xs text-stone-500">{label}</p>
      <p className={`text-lg font-semibold tabular-nums ${tone ?? "text-stone-900"}`}>{value}</p>
      {sub && <p className="text-xs text-stone-500">{sub}</p>}
    </div>
  );
}

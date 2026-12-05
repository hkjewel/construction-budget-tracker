import Link from "next/link";
import { getBills } from "@/lib/data/bills";
import { getSectorsWithTotals } from "@/lib/data/sectors";
import { getVendorsWithTotals } from "@/lib/data/vendors";
import { taka } from "@/lib/format";

export const dynamic = "force-dynamic";

function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

export default async function ReportsPage() {
  const [bills, sectors, vendors] = await Promise.all([getBills({ sort: "date_asc" }), getSectorsWithTotals(), getVendorsWithTotals()]);

  // Monthly report: paid per sector per month (by bill_date)
  const months = Array.from(new Set(bills.map((b) => b.bill_date.slice(0, 7)))).sort().reverse();
  const grid = new Map<string, number>(); // `${month}|${sectorId}` -> paid
  const monthTotal = new Map<string, number>();
  for (const b of bills) {
    const m = b.bill_date.slice(0, 7);
    grid.set(`${m}|${b.sector_id}`, (grid.get(`${m}|${b.sector_id}`) ?? 0) + b.paid_amount);
    monthTotal.set(m, (monthTotal.get(m) ?? 0) + b.paid_amount);
  }

  const cashBills = bills.filter((b) => !b.vendor_id);
  const cash = {
    billed: cashBills.reduce((a, b) => a + b.total_amount, 0),
    paid: cashBills.reduce((a, b) => a + b.paid_amount, 0),
    due: cashBills.reduce((a, b) => a + b.due_amount, 0),
    n: cashBills.length,
  };
  const vendorsRanked = [...vendors].filter((v) => v.bill_count > 0).sort((a, b) => b.billed - a.billed);
  const attention = [...sectors].sort((a, b) => a.remaining - b.remaining);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h1">Reports</h1>
          <p className="text-sm text-stone-500">Monthly spending per sector, vendor totals, and a full CSV export.</p>
        </div>
        <a href="/api/export" className="btn-primary" download>
          ⬇ Export ledger (CSV)
        </a>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Monthly paid, by sector</h2>
        {months.length === 0 ? (
          <div className="card p-6 text-center text-sm text-stone-500">No bills yet.</div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                  <th className="px-3 py-2 font-medium">Month</th>
                  {sectors.map((s) => (
                    <th key={s.id} className="px-3 py-2 text-right font-medium">{s.name}</th>
                  ))}
                  <th className="px-3 py-2 text-right font-semibold text-stone-700">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {months.map((m) => (
                  <tr key={m}>
                    <td className="whitespace-nowrap px-3 py-2 font-medium">{monthLabel(m)}</td>
                    {sectors.map((s) => {
                      const v = grid.get(`${m}|${s.id}`) ?? 0;
                      return (
                        <td key={s.id} className={`px-3 py-2 text-right tabular-nums ${v ? "" : "text-stone-300"}`}>
                          {v ? taka(v) : "—"}
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">{taka(monthTotal.get(m) ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-stone-200 bg-stone-50 font-semibold">
                  <td className="px-3 py-2">All time</td>
                  {sectors.map((s) => (
                    <td key={s.id} className="px-3 py-2 text-right tabular-nums">{taka(s.spent)}</td>
                  ))}
                  <td className="px-3 py-2 text-right tabular-nums">{taka(sectors.reduce((a, s) => a + s.spent, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Sectors needing attention (least remaining first)</h2>
        <ul className="card divide-y divide-stone-100">
          {attention.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <Link href={`/bills?sector=${s.id}`} className="font-medium hover:underline">{s.name}</Link>
              <span className={`tabular-nums ${s.remaining < 0 ? "font-semibold text-red-600" : ""}`}>
                {taka(s.remaining)} left of {taka(s.budget_amount)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Per-vendor summary (highest billed first)</h2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                <th className="px-3 py-2 font-medium">Vendor</th>
                <th className="px-3 py-2 text-right font-medium">Bills</th>
                <th className="px-3 py-2 text-right font-medium">Billed</th>
                <th className="px-3 py-2 text-right font-medium">Paid</th>
                <th className="px-3 py-2 text-right font-medium">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {vendorsRanked.map((v) => (
                <tr key={v.id}>
                  <td className="px-3 py-2"><Link href={`/bills?vendor=${v.id}`} className="font-medium hover:underline">{v.name}</Link></td>
                  <td className="px-3 py-2 text-right tabular-nums">{v.bill_count}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{taka(v.billed)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{taka(v.paid)}</td>
                  <td className={`px-3 py-2 text-right tabular-nums ${v.due > 0 ? "text-amber-700" : "text-stone-400"}`}>{taka(v.due)}</td>
                </tr>
              ))}
              {cash.n > 0 && (
                <tr>
                  <td className="px-3 py-2"><Link href="/bills?vendor=none" className="font-medium italic hover:underline">Cash / no vendor</Link></td>
                  <td className="px-3 py-2 text-right tabular-nums">{cash.n}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{taka(cash.billed)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{taka(cash.paid)}</td>
                  <td className={`px-3 py-2 text-right tabular-nums ${cash.due > 0 ? "text-amber-700" : "text-stone-400"}`}>{taka(cash.due)}</td>
                </tr>
              )}
              {vendorsRanked.length === 0 && cash.n === 0 && (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-stone-500">No bills yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

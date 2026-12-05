import Link from "next/link";
import { Suspense } from "react";
import BillFilters from "@/components/BillFilters";
import BillList from "@/components/BillList";
import { getBills, type BillSort } from "@/lib/data/bills";
import { getSectors } from "@/lib/data/sectors";
import { getVendors } from "@/lib/data/vendors";
import { taka } from "@/lib/format";

export const dynamic = "force-dynamic";

const SORTS: BillSort[] = ["date_desc", "date_asc", "amount_desc", "amount_asc"];
const UUID = /^[0-9a-f-]{36}$/i;

export default async function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string; vendor?: string; sort?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const sectorId = sp.sector && UUID.test(sp.sector) ? sp.sector : undefined;
  const vendorId = sp.vendor === "none" || (sp.vendor && UUID.test(sp.vendor)) ? sp.vendor : undefined;
  const sort = SORTS.includes(sp.sort as BillSort) ? (sp.sort as BillSort) : "date_desc";

  const [bills, sectors, vendors] = await Promise.all([
    getBills({ sectorId, vendorId, sort, q: sp.q?.slice(0, 100) }),
    getSectors(),
    getVendors(),
  ]);

  const total = bills.reduce((a, b) => a + b.total_amount, 0);
  const paid = bills.reduce((a, b) => a + b.paid_amount, 0);
  const due = bills.reduce((a, b) => a + b.due_amount, 0);
  const filtered = !!(sectorId || vendorId || sp.q);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="h1">Bills</h1>
          <p className="text-sm text-stone-500">Every payment, newest first. Tap a bill to edit or delete it.</p>
        </div>
        <Link href={`/bills/new${sectorId ? `?sector=${sectorId}` : ""}`} className="btn-primary shrink-0">
          + New Bill
        </Link>
      </div>

      <Suspense>
        <BillFilters sectors={sectors} vendors={vendors} />
      </Suspense>

      <p className="text-sm text-stone-600">
        {bills.length} bill{bills.length === 1 ? "" : "s"}
        {filtered && " matching"} · billed <strong className="tabular-nums">{taka(total)}</strong> · paid{" "}
        <strong className="tabular-nums">{taka(paid)}</strong>
        {due > 0 && (
          <>
            {" "}· due <strong className="tabular-nums text-amber-700">{taka(due)}</strong>
          </>
        )}
      </p>

      <BillList
        bills={bills}
        empty={
          filtered ? (
            "No bills match these filters."
          ) : (
            <>
              No bills yet. <Link href="/bills/new" className="font-medium text-emerald-700 underline">Log your first bill.</Link>
            </>
          )
        }
      />
    </div>
  );
}

import Link from "next/link";
import BillForm from "@/components/BillForm";
import { getSectors } from "@/lib/data/sectors";
import { getVendors } from "@/lib/data/vendors";
import { todayISO } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function NewBillPage({ searchParams }: { searchParams: Promise<{ sector?: string }> }) {
  const { sector } = await searchParams;
  const [sectors, vendors] = await Promise.all([getSectors(), getVendors()]);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <Link href="/" className="text-sm text-stone-500 hover:underline">← Dashboard</Link>
        <h1 className="h1 mt-1">New bill</h1>
      </div>
      {sectors.length === 0 ? (
        <div className="card p-6 text-sm text-stone-600">
          You need a sector before logging bills. <Link href="/sectors" className="font-medium text-emerald-700 underline">Add one</Link>.
        </div>
      ) : (
        <BillForm sectors={sectors} vendors={vendors} defaultDate={todayISO()} defaultSectorId={sector} />
      )}
    </div>
  );
}

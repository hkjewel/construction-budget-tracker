import Link from "next/link";
import { notFound } from "next/navigation";
import BillForm from "@/components/BillForm";
import { getBill } from "@/lib/data/bills";
import { getSectors } from "@/lib/data/sectors";
import { getVendors } from "@/lib/data/vendors";
import { formatDate, todayISO } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EditBillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [bill, sectors, vendors] = await Promise.all([getBill(id), getSectors(), getVendors()]);
  if (!bill) notFound();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <Link href="/bills" className="text-sm text-stone-500 hover:underline">← All bills</Link>
        <h1 className="h1 mt-1">Edit bill</h1>
        <p className="text-sm text-stone-500">
          Logged {formatDate(bill.created_at.slice(0, 10))} · {bill.sector_name}
        </p>
      </div>
      <BillForm sectors={sectors} vendors={vendors} bill={bill} defaultDate={todayISO()} />
    </div>
  );
}

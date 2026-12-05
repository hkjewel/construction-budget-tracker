import Link from "next/link";
import type { BillWithNames } from "@/lib/data/types";
import { formatDate, taka } from "@/lib/format";

export default function BillList({ bills, empty }: { bills: BillWithNames[]; empty?: React.ReactNode }) {
  if (bills.length === 0) {
    return <div className="card p-6 text-center text-sm text-stone-500">{empty ?? "No bills yet."}</div>;
  }
  return (
    <ul className="card divide-y divide-stone-100 overflow-hidden">
      {bills.map((b) => (
        <li key={b.id}>
          <Link href={`/bills/${b.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-stone-900">{b.item_description}</p>
              <p className="truncate text-xs text-stone-500">
                {formatDate(b.bill_date)} · {b.sector_name} · {b.vendor_name ?? "Cash / no vendor"}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-semibold tabular-nums">{taka(b.paid_amount)}</p>
              {b.due_amount > 0 ? (
                <p className="text-xs tabular-nums text-amber-700">{taka(b.due_amount)} due</p>
              ) : (
                <p className="text-xs text-stone-400">paid in full</p>
              )}
            </div>
            <span aria-hidden className="text-stone-300">›</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

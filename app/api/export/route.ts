import { getBills } from "@/lib/data/bills";
import { todayISO } from "@/lib/format";

export const dynamic = "force-dynamic";

function cell(v: unknown): string {
  let s = v == null ? "" : String(v);
  // Neutralise spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET() {
  const bills = await getBills({ sort: "date_asc" });
  const header = ["Date", "Sector", "Vendor", "Item", "Total (BDT)", "Paid (BDT)", "Due (BDT)", "Notes"];
  const rows = bills.map((b) => [
    b.bill_date,
    b.sector_name,
    b.vendor_name ?? "Cash / no vendor",
    b.item_description,
    b.total_amount,
    b.paid_amount,
    b.due_amount,
    b.notes ?? "",
  ]);
  // BOM so Excel opens UTF-8 (৳, Bangla text) correctly
  const csv = "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="construction-ledger-${todayISO()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

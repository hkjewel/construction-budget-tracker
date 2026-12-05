import { AddVendor, VendorRow } from "@/components/VendorEditor";
import { getVendorsWithTotals } from "@/lib/data/vendors";

export const dynamic = "force-dynamic";

export default async function VendorsPage() {
  const vendors = await getVendorsWithTotals();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="h1">Vendors</h1>
        <p className="text-sm text-stone-500">Contractors and suppliers, with what you&apos;ve paid and still owe each.</p>
      </div>
      {vendors.length === 0 ? (
        <div className="card p-6 text-center text-sm text-stone-500">No vendors yet — add one below.</div>
      ) : (
        <ul className="card divide-y divide-stone-100">
          {vendors.map((v) => (
            <VendorRow key={`${v.id}-${v.name}-${v.phone}-${v.notes}`} v={v} />
          ))}
        </ul>
      )}
      <AddVendor />
    </div>
  );
}

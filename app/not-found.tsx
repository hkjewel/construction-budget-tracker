import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg space-y-3 p-6 text-center">
      <h1 className="text-lg font-semibold">Not found</h1>
      <p className="text-sm text-stone-600">That bill or page doesn&apos;t exist — it may have been deleted.</p>
      <Link href="/" className="btn-primary">Back to dashboard</Link>
    </div>
  );
}

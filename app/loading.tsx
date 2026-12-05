export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 animate-pulse rounded bg-stone-200" />
      <div className="card h-20 animate-pulse bg-stone-50" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="card h-36 animate-pulse bg-stone-50" />
        ))}
      </div>
      <div className="card h-48 animate-pulse bg-stone-50" />
    </div>
  );
}

"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto max-w-lg space-y-3 p-6 text-center">
      <h1 className="text-lg font-semibold">Couldn&apos;t load the ledger</h1>
      <p className="text-sm text-stone-600">
        Check your connection and try again. Nothing you saved earlier has been lost.
      </p>
      {error.digest && <p className="text-xs text-stone-400">Ref: {error.digest}</p>}
      <button onClick={reset} className="btn-primary">
        Try again
      </button>
    </div>
  );
}

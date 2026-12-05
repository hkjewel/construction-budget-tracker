const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** 150000 -> "৳150,000" */
export function taka(n: number): string {
  const sign = n < 0 ? "−" : "";
  return `${sign}৳${nf.format(Math.abs(n))}`;
}

export function num(n: number): string {
  return nf.format(n);
}

export type Utilization = "ok" | "warning" | "over";

/** Rule-based scoring from INTELLIGENCE_LAYER: ≥80% warning, >100% overrun. */
export function utilization(spent: number, budget: number): { pct: number; level: Utilization } {
  const pct = budget > 0 ? (spent / budget) * 100 : spent > 0 ? Infinity : 0;
  const level: Utilization = pct > 100 ? "over" : pct >= 80 ? "warning" : "ok";
  return { pct, level };
}

export function pctLabel(pct: number): string {
  if (!Number.isFinite(pct)) return "—";
  return `${pct >= 10 ? Math.round(pct) : pct.toFixed(1)}%`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Today in Asia/Dhaka as YYYY-MM-DD (the bills are paid in Bangladesh). */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}

/** Number and unit formatting shared by the dashboard, wizard and project workspace. */

export const formatUsd = (value: number) =>
  `$${Math.round(value).toLocaleString("en-US")}`;

/** $150k, $1.2M */
export function formatUsdShort(value: number) {
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (Math.abs(value) >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${Math.round(value)}`;
}

export const formatUsdRange = (low: number, high: number) =>
  `${formatUsdShort(low)} - ${formatUsdShort(high)}`;

/** 28 Aug 2026 */
export function formatDate(value?: string | null) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** "15–25 Credits", "1 Credit"; `times` for several of the same. */
export function formatCreditRange(estimate: { low: number; high: number } | undefined, times = 1) {
  if (!estimate) return "—";
  const low = estimate.low * times;
  const high = estimate.high * times;
  return `${low === high ? low : `${low}–${high}`} ${high === 1 ? "Credit" : "Credits"}`;
}

// Interface formatting. Pure text transforms of values already in data/companies.json; never computes a figure.
import type { IndicatorId } from "@/lib/contract";

const MINUS = "−";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
export const shortDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
};

/** "Twelve months to 30 September 2026" → "TTM · 30 Sep 2026"; "At 30 September 2026" → "At 30 Sep 2026". */
export function shortPeriod(full: string): string {
  const m = full.match(/(\d{1,2}) (\w+) (\d{4})$/);
  if (!m) return full;
  const date = `${m[1]} ${m[2].slice(0, 3)} ${m[3]}`;
  if (full.startsWith("Twelve months")) return `TTM · ${date}`;
  if (full.startsWith("At ")) return `At ${date}`;
  return full;
}

/** "Q3 2026 (July to September)" → "Q3 2026". */
export const quarterShort = (label: string) => label.replace(/ \(.*\)$/, "");

const sign = (s: string) => s.replace("-", MINUS);

/** Difference between two displayed values, in the indicator's own unit. */
export function change(id: IndicatorId, now: number, prev: number): string {
  const d = now - prev;
  const plus = d > 0 ? "+" : "";
  if (id === "debt_cash") return sign(`${plus}${d.toFixed(1)}×`);
  if (id === "margin_compression") return sign(`${plus}${d.toFixed(1)} pp`);
  return sign(`${plus}${Math.round(d * 100)} pp`);
}

/** $1.30B, $610M. Same decimals within a column. */
export function money(v: number | null): string {
  if (v === null) return "—";
  const a = Math.abs(v);
  const s = a >= 1e9 ? `$${(a / 1e9).toFixed(2)}B` : `$${(a / 1e6).toFixed(0)}M`;
  return v < 0 ? MINUS + s : s;
}

/** 4,413,200,000 */
export const full = (v: number | null) => (v === null ? "—" : sign(v.toLocaleString("en-US")));

/** Axis and tick text for a threshold or scale end. */
export function unit(id: IndicatorId, v: number): string {
  if (id === "debt_cash") return `${v.toFixed(1)}×`;
  if (id === "margin_compression") return sign(`${v > 0 ? "+" : ""}${v} pp`);
  return `${Math.round(v * 100)}%`;
}

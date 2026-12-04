const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export const flowLabel = (end: string) => `Twelve months to ${longDate(end)}`;
export const stockLabel = (end: string) => `At ${longDate(end)}`;

/** "Q3 2026 (July to September)", using the company's fiscal quarter. */
export function quarterLabel(fp: string, fy: number, end: string): string {
  const q = fp === "FY" ? 4 : Number(fp.replace("Q", ""));
  const [, mm, dd] = end.split("-").map(Number);
  // 52/53-week years end in the first days of a month (2 October = quarter to September).
  const m = (dd <= 7 ? mm - 2 + 12 : mm - 1) % 12;
  return `Q${q} ${fy} (${MONTHS[(m + 10) % 12]} to ${MONTHS[m]})`;
}

const MINUS = "−";
const sign = (n: string) => n.replace("-", MINUS);
export const pct = (v: number) => sign(`${Math.round(v * 100)}%`);
export const times = (v: number) => sign(`${v.toFixed(1)}×`);
export const pp = (v: number) => (v > 0 ? "+" : "") + sign(`${v.toFixed(1)} pp`);

import type { CompanyFacts, Fact } from "./types";

/** USD facts for a us-gaap tag, amendments excluded. Empty when absent. */
export function usdFacts(cf: CompanyFacts, tag: string): Fact[] {
  const arr = cf.facts["us-gaap"]?.[tag]?.units?.USD ?? [];
  return arr.filter((f) => !f.form.endsWith("/A"));
}

/** Restatements resolved per period: within one (start, end), the latest filed wins. */
export function pick(facts: Fact[], start: string | undefined, end: string): Fact | null {
  const same = facts.filter((f) => f.end === end && f.start === start && !f.form.endsWith("/A"));
  return same.sort((a, b) => b.filed.localeCompare(a.filed))[0] ?? null;
}

/** One fact per distinct (start, end), each resolved with pick. */
export function periods(facts: Fact[]): Fact[] {
  const keys = new Map<string, { start?: string; end: string }>();
  for (const f of facts) keys.set(`${f.start ?? ""}|${f.end}`, { start: f.start, end: f.end });
  return [...keys.values()]
    .map((k) => pick(facts, k.start, k.end)!)
    .sort((a, b) => b.end.localeCompare(a.end) || (a.start ?? "").localeCompare(b.start ?? ""));
}

export const days = (f: Fact) =>
  f.start ? Math.round((Date.parse(f.end) - Date.parse(f.start)) / 86_400_000) + 1 : 0;

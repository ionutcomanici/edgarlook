import type { CompanyFacts, Fact } from "@/lib/edgar/types";
import { days, periods, pick, usdFacts } from "@/lib/edgar/select";
import { isVerified } from "@/config/mappings";
import { CANDIDATES, MATURITY_BUCKETS, MATURITY_MAX_AGE_DAYS, type Candidate, type InputId } from "./definitions";
import type { MaturityWall } from "@/lib/contract";
import { stockLabel } from "./format";

export interface Ctx { cf: CompanyFacts; draft: boolean }

export interface Resolved {
  ok: true;
  value: number;
  tag: string;
  accn: string;      // latest-filed fact used
  facts: Fact[];
  parts: string;     // how the value was built, for the verification report
  verified: boolean;
}
export interface Missing { ok: false; note: string; tried: string[] }
export type Result = Resolved | Missing;

const isAnnual = (f: Fact) => { const d = days(f); return d >= 350 && d <= 380; };
const latestAccn = (fs: Fact[]) => [...fs].sort((a, b) => b.filed.localeCompare(a.filed))[0].accn;
const tagsOf = (c: Candidate) => (typeof c === "string" ? [c] : [...c]);
const verifiedAll = (input: InputId, c: Candidate) => tagsOf(c).every((t) => isVerified(input, t));

/** Facts of a tag, or none when the pair is unverified outside draft mode. */
function factsFor(ctx: Ctx, input: InputId, tag: string): Fact[] {
  if (!ctx.draft && !isVerified(input, tag)) return [];
  return usdFacts(ctx.cf, tag);
}

const missing = (input: InputId, note?: string): Missing => {
  const tried = (CANDIDATES[input] as readonly Candidate[]).map((c) => tagsOf(c).join(" + "));
  return { ok: false, note: note ?? `No reported value. Tags tried: ${tried.join(", ")}`, tried };
};

/** Start of the current fiscal period: the annual fact's start (10-K) or the year-to-date start (10-Q). */
export function currentYearStart(ctx: Ctx, input: InputId, form: string, end: string): string | null {
  for (const tag of CANDIDATES[input] as readonly string[]) {
    const ps = periods(factsFor(ctx, input, tag)).filter((f) => f.end === end && f.start);
    const f = form === "10-K" ? ps.find(isAnnual) : ps.filter((p) => days(p) < 350).sort((a, b) => days(b) - days(a))[0];
    if (f?.start) return f.start;
  }
  return null;
}

/** TTM flow value. All periods from one tag; next candidate if any period is missing. */
export function flow(ctx: Ctx, input: InputId, form: string, end: string): Result {
  let note: string | undefined;
  for (const tag of CANDIDATES[input] as readonly string[]) {
    const ps = periods(factsFor(ctx, input, tag));
    const verified = isVerified(input, tag);
    if (form === "10-K") {
      const a = ps.find((f) => f.end === end && f.start && isAnnual(f));
      if (a) return { ok: true, value: a.val, tag, accn: a.accn, facts: [a], parts: `annual ${a.start}→${a.end}`, verified };
      continue;
    }
    const ytd = ps.filter((f) => f.end === end && f.start && days(f) < 350).sort((a, b) => days(b) - days(a))[0];
    if (!ytd) continue;
    const fy = ps.filter((f) => f.start && isAnnual(f) && f.end < ytd.start!).sort((a, b) => b.end.localeCompare(a.end))[0];
    if (!fy) continue;
    const prior = ps
      .filter((f) => f.start === fy.start && f.end < fy.end && !isAnnual(f))
      .sort((a, b) => Math.abs(days(a) - days(ytd)) - Math.abs(days(b) - days(ytd)))[0];
    if (!prior) continue;
    if (Math.abs(days(prior) - days(ytd)) > 3) { note ??= "Year-to-date periods do not match"; continue; }
    const used = [fy, ytd, prior];
    return {
      ok: true, value: fy.val + ytd.val - prior.val, tag, accn: latestAccn(used), facts: used, verified,
      parts: `FY ${fy.start}→${fy.end} (${fy.val}) + YTD ${ytd.start}→${ytd.end} (${ytd.val}) − YTD ${prior.start}→${prior.end} (${prior.val})`,
    };
  }
  return missing(input, note);
}

/** Instant value at the period end. An inner array is a sum; both parts required. */
export function stock(ctx: Ctx, input: InputId, end: string): Result {
  for (const c of CANDIDATES[input] as readonly Candidate[]) {
    const fs = tagsOf(c).map((t) => pick(factsFor(ctx, input, t), undefined, end));
    if (fs.some((f) => !f)) continue;
    const used = fs as Fact[];
    return {
      ok: true, value: used.reduce((s, f) => s + f.val, 0), tag: tagsOf(c).join(" + "), accn: latestAccn(used),
      facts: used, parts: `at ${end}${used.length > 1 ? ` (${used.map((f) => f.val).join(" + ")})` : ""}`,
      verified: verifiedAll(input, c),
    };
  }
  return missing(input);
}

export interface Year { start: string; end: string; op: Fact; rev: Fact; opTag: string; revTag: string; verified: boolean }

/** Last 3 completed fiscal years ending before `before`, each tag constant across the years. */
export function baselineYears(ctx: Ctx, before: string): Year[] | null {
  for (const opTag of CANDIDATES.operatingIncome as readonly string[]) {
    const annual = periods(factsFor(ctx, "operatingIncome", opTag)).filter((f) => f.start && isAnnual(f) && f.end < before);
    const years: Fact[] = [];
    for (const f of annual.sort((a, b) => b.end.localeCompare(a.end))) {
      if (years.length && f.end >= years[years.length - 1].start!) continue; // overlapping period
      years.push(f);
      if (years.length === 3) break;
    }
    if (years.length < 3) continue;
    for (const revTag of CANDIDATES.revenue as readonly string[]) {
      const rf = factsFor(ctx, "revenue", revTag);
      const revs = years.map((y) => pick(rf, y.start, y.end));
      if (revs.some((r) => !r)) continue;
      const verified = isVerified("operatingIncome", opTag) && isVerified("revenue", revTag);
      return years.map((y, i) => ({ start: y.start!, end: y.end, op: y, rev: revs[i]!, opTag, revTag, verified }));
    }
  }
  return null;
}

export function shortTermWarnings(cf: CompanyFacts, end: string, tags: readonly string[]): string[] {
  return tags.filter((t) => pick(usdFacts(cf, t), undefined, end)).map((t) => `Also reports ${t} at ${end}; not added to debt.`);
}

/** Fiscal year and period of a filing, read from any fact it carries. */
export function fiscalOf(cf: CompanyFacts, accn: string): { fy: number; fp: string } | null {
  for (const tax of Object.values(cf.facts)) for (const t of Object.values(tax)) for (const arr of Object.values(t.units)) {
    const f = arr.find((x) => x.accn === accn && x.fp);
    if (f) return { fy: f.fy, fp: f.fp };
  }
  return null;
}

/**
 * Maturity wall at the latest balance date, on or before `end`, where every bucket is reported.
 * Buckets are never mixed across dates and never filled in.
 */
export function maturityWall(ctx: Ctx, end: string): MaturityWall & { verified: boolean } {
  const facts = MATURITY_BUCKETS.map((b) =>
    !ctx.draft && !isVerified("maturities", b.tag) ? [] : usdFacts(ctx.cf, b.tag).filter((f) => !f.start && f.end <= end));
  const dates = [...new Set(facts.flat().map((f) => f.end))].sort().reverse();
  const minDate = new Date(Date.parse(end) - MATURITY_MAX_AGE_DAYS * 86_400_000).toISOString().slice(0, 10);
  const verified = MATURITY_BUCKETS.every((b) => isVerified("maturities", b.tag));
  for (const d of dates) {
    if (d < minDate) break;
    const picked = facts.map((fs) => pick(fs, undefined, d));
    if (picked.some((f) => !f)) continue;
    const used = picked as Fact[];
    return {
      status: "reported", asOf: d, period: stockLabel(d), accn: latestAccn(used), verified,
      buckets: MATURITY_BUCKETS.map((b, i) => ({ label: b.label, tag: b.tag, value: used[i].val })),
      total: used.reduce((s, f) => s + f.val, 0), note: null,
    };
  }
  const missing = MATURITY_BUCKETS.filter((_, i) => !facts[i].some((f) => f.end >= minDate)).map((b) => b.tag);
  return {
    status: "unreported", asOf: null, period: stockLabel(end), accn: null, verified,
    buckets: MATURITY_BUCKETS.map((b) => ({ label: b.label, tag: b.tag, value: null })), total: null,
    note: missing.length
      ? `No complete maturity schedule within ${MATURITY_MAX_AGE_DAYS} days of the period end. Tags missing: ${missing.join(", ")}`
      : "Maturity buckets are not all reported at the same balance date",
  };
}

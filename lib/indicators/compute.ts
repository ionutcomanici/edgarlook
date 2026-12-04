import type { Company, Filing, Indicator, IndicatorId, Input, MaturityWall, Snapshot, Status } from "@/lib/contract";
import type { CompanyFacts } from "@/lib/edgar/types";
import { INDICATORS, INDICATOR_ORDER, INPUT_LABELS, SHORT_TERM_WARN_TAGS, type InputId } from "./definitions";
import { flowLabel, longDate, pct, pp, quarterLabel, stockLabel, times } from "./format";
import { baselineYears, currentYearStart, fiscalOf, flow, maturityWall, shortTermWarnings, stock, type Ctx, type Result } from "./periods";
import { MATURITY_SUM_TOLERANCE } from "./definitions";

export interface FilingRef { form: "10-K" | "10-Q"; accn: string; filedOn: string; periodEnd: string }

/** One row of the verification report. */
export interface InputLog { input: string; tag: string | null; value: number | null; period: string; accn: string | null; verified: boolean | null; detail: string }

export interface FilingResult { indicators: Indicator[]; denominators: Company["denominators"]; maturities: MaturityWall; log: InputLog[]; warnings: string[]; label: string }

function status(id: IndicatorId, v: number): Status {
  const t = INDICATORS[id];
  const beyond = (x: number) => (id === "margin_compression" ? v < x : v > x); // strict
  return beyond(t.pressure) ? "pressure" : beyond(t.watch) ? "watch" : "ok";
}

function base(id: IndicatorId, period: string, inputs: Input[]): Omit<Indicator, "status" | "value" | "display" | "note"> {
  const t = INDICATORS[id];
  return { id, previous: null, thresholds: { watch: t.watch, pressure: t.pressure }, period, formula: t.formula, inputs };
}

const toInput = (id: InputId, r: Result, period: string, label = INPUT_LABELS[id]): Input =>
  r.ok ? { label, tag: r.tag, value: r.value, period, accn: r.accn } : { label, tag: null, value: null, period, accn: null };

const unreported = (b: ReturnType<typeof base>, note: string): Indicator => ({ ...b, status: "unreported", value: null, display: null, note });
const valued = (b: ReturnType<typeof base>, v: number, display: string): Indicator =>
  ({ ...b, status: status(b.id, v), value: v, display, note: null });
const forced = (b: ReturnType<typeof base>, note: string): Indicator => ({ ...b, status: "pressure", value: null, display: null, note });

const missNote = (pairs: [string, Result][]) =>
  pairs.filter(([, r]) => !r.ok).map(([l, r]) => `${l}: ${(r as { note: string }).note}`).join(" ");

export function computeFiling(ctx: Ctx, f: FilingRef): FilingResult {
  const flowP = flowLabel(f.periodEnd);
  const stockP = stockLabel(f.periodEnd);
  const log: InputLog[] = [];
  const res = (id: InputId, r: Result, period: string, label = INPUT_LABELS[id]) => {
    log.push(r.ok
      ? { input: label, tag: r.tag, value: r.value, period, accn: r.accn, verified: r.verified, detail: r.parts }
      : { input: label, tag: null, value: null, period, accn: null, verified: null, detail: r.note });
    return r;
  };

  const ocf = res("ocf", flow(ctx, "ocf", f.form, f.periodEnd), flowP);
  const capex = res("capex", flow(ctx, "capex", f.form, f.periodEnd), flowP);
  const debt = res("debt", stock(ctx, "debt", f.periodEnd), stockP);
  const cash = res("cash", stock(ctx, "cash", f.periodEnd), stockP);
  const cur = res("currentDebt", stock(ctx, "currentDebt", f.periodEnd), stockP);
  const op = res("operatingIncome", flow(ctx, "operatingIncome", f.form, f.periodEnd), flowP);
  const rev = res("revenue", flow(ctx, "revenue", f.form, f.periodEnd), flowP);

  const out: Indicator[] = [];

  // capex_ocf
  {
    const b = base("capex_ocf", flowP, [toInput("capex", capex, flowP), toInput("ocf", ocf, flowP)]);
    if (ocf.ok && ocf.value <= 0) out.push(forced(b, ocf.value === 0 ? "Operating cash flow is zero" : "Operating cash flow is negative"));
    else if (!capex.ok || !ocf.ok) out.push(unreported(b, missNote([["Capital expenditure", capex], ["Operating cash flow", ocf]])));
    else out.push(valued(b, capex.value / ocf.value, pct(capex.value / ocf.value)));
  }
  // debt_cash and maturities_liquidity
  for (const [id, num, numId] of [["debt_cash", debt, "debt"], ["maturities_liquidity", cur, "currentDebt"]] as const) {
    const b = base(id, stockP, [toInput(numId, num, stockP), toInput("cash", cash, stockP)]);
    if (cash.ok && cash.value === 0) out.push(forced(b, "Reported cash is zero"));
    else if (!num.ok || !cash.ok) out.push(unreported(b, missNote([[INPUT_LABELS[numId], num], ["Cash", cash]])));
    else {
      const v = num.value / cash.value;
      out.push(valued(b, v, id === "debt_cash" ? times(v) : pct(v)));
    }
  }
  // margin_compression
  {
    const inputs: Input[] = [toInput("operatingIncome", op, flowP), toInput("revenue", rev, flowP)];
    const start = currentYearStart(ctx, "operatingIncome", f.form, f.periodEnd) ?? currentYearStart(ctx, "revenue", f.form, f.periodEnd);
    const years = start ? baselineYears(ctx, start) : null;
    for (const y of years ?? []) {
      const p = `Fiscal year to ${longDate(y.end)}`;
      inputs.push({ label: `Operating income, ${p.toLowerCase()}`, tag: y.opTag, value: y.op.val, period: p, accn: y.op.accn });
      inputs.push({ label: `Revenue, ${p.toLowerCase()}`, tag: y.revTag, value: y.rev.val, period: p, accn: y.rev.accn });
      log.push({ input: `Baseline operating income`, tag: y.opTag, value: y.op.val, period: p, accn: y.op.accn, verified: y.verified, detail: `${y.start}→${y.end}` });
      log.push({ input: `Baseline revenue`, tag: y.revTag, value: y.rev.val, period: p, accn: y.rev.accn, verified: y.verified, detail: `${y.start}→${y.end}` });
    }
    const b = base("margin_compression", flowP, inputs);
    if (!op.ok || !rev.ok) out.push(unreported(b, missNote([["Operating income", op], ["Revenue", rev]])));
    else if (!years) out.push(unreported(b, "Insufficient history"));
    else if (rev.value === 0 || years.some((y) => y.rev.val === 0)) out.push(unreported(b, "Reported revenue is zero"));
    else {
      const mean = years.reduce((s, y) => s + y.op.val / y.rev.val, 0) / years.length;
      const v = (op.value / rev.value - mean) * 100;
      out.push(valued(b, v, pp(v)));
    }
  }

  const wall = maturityWall(ctx, f.periodEnd);
  const { verified: wallVerified, ...maturities } = wall;
  for (const b of maturities.buckets) {
    log.push({ input: `Maturity: ${b.label}`, tag: b.tag, value: b.value, period: maturities.period, accn: maturities.accn,
      verified: b.value === null ? null : wallVerified, detail: maturities.note ?? `at ${maturities.asOf}` });
  }
  const warnings = shortTermWarnings(ctx.cf, f.periodEnd, SHORT_TERM_WARN_TAGS);
  if (maturities.total !== null && debt.ok && maturities.asOf === f.periodEnd) {
    const gap = Math.abs(maturities.total - debt.value) / debt.value;
    if (gap > MATURITY_SUM_TOLERANCE) warnings.push(`Maturity buckets sum to ${maturities.total} vs total debt ${debt.value} (${(gap * 100).toFixed(1)}% apart).`);
  }

  const fiscal = fiscalOf(ctx.cf, f.accn);
  return {
    indicators: INDICATOR_ORDER.map((id) => out.find((i) => i.id === id)!),
    denominators: {
      cash: cash.ok ? cash.value : null, debt: debt.ok ? debt.value : null,
      currentDebt: cur.ok ? cur.value : null,
      ocfTtm: ocf.ok ? ocf.value : null, revenueTtm: rev.ok ? rev.value : null,
    },
    maturities,
    log,
    warnings,
    label: fiscal ? quarterLabel(fiscal.fp, fiscal.fy, f.periodEnd) : longDate(f.periodEnd),
  };
}

export interface CompanyMeta { ticker: string; name: string; cik: string; url: (accn: string) => string }

/** How many filings the history keeps, latest included (two years of quarters). */
export const HISTORY_DEPTH = 8;

const withPrevious = (now: FilingResult, prev: FilingResult | null): Indicator[] =>
  now.indicators.map((ind, n) => ({
    ...ind,
    previous: prev ? { value: prev.indicators[n].value, display: prev.indicators[n].display, period: prev.label } : null,
  }));

const toFiling = (f: FilingRef, url: string): Filing =>
  ({ type: f.form, accessionNumber: f.accn, filedOn: f.filedOn, periodEnd: f.periodEnd, url });

/**
 * Latest filing plus history. `filings` is newest first (10-K and 10-Q, amendments excluded).
 * Every snapshot is the same computation; `previous` always comes from the filing before it.
 */
export function computeCompany(cf: CompanyFacts, meta: CompanyMeta, filings: FilingRef[], draft: boolean) {
  const ctx: Ctx = { cf, draft };
  const results = filings.slice(0, HISTORY_DEPTH + 1).map((f) => computeFiling(ctx, f));
  const history: Snapshot[] = results.slice(0, HISTORY_DEPTH).map((r, i) => ({
    label: r.label,
    filing: toFiling(filings[i], meta.url(filings[i].accn)),
    denominators: r.denominators,
    indicators: withPrevious(r, results[i + 1] ?? null),
    maturities: r.maturities,
  }));
  const latest = history[0];
  const company: Company = {
    ticker: meta.ticker, name: meta.name, cik: meta.cik,
    filing: latest.filing,
    denominators: latest.denominators,
    indicators: latest.indicators,
    maturities: latest.maturities,
    history,
  };
  return { company, results };
}

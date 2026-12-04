// Fake data for the composite specimen (session 6). Never imported by a real page.
import type { Company, Indicator, IndicatorId, MaturityWall, Snapshot, Status } from "@/lib/contract";

const T: Record<IndicatorId, { watch: number; pressure: number; formula: string }> = {
  capex_ocf: { watch: 0.7, pressure: 1, formula: "TTM capital expenditure ÷ TTM operating cash flow" },
  debt_cash: { watch: 2, pressure: 3, formula: "Total debt ÷ cash, at balance date" },
  maturities_liquidity: { watch: 0.35, pressure: 0.5, formula: "Debt due within 12 months ÷ cash, at balance date" },
  margin_compression: { watch: -2, pressure: -5, formula: "TTM operating margin minus the mean annual operating margin of the last 3 completed fiscal years" },
};
const ACCN = "0001234567-26-000112";
const TTM = "Twelve months to 30 September 2026";
const AT = "At 30 September 2026";

function ind(id: IndicatorId, status: Status, value: number | null, display: string | null, prev: [number, string] | null, note: string | null = null): Indicator {
  const isFlow = id === "capex_ocf" || id === "margin_compression";
  const inputs = {
    capex_ocf: [
      { label: "Capital expenditure", tag: "PaymentsToAcquirePropertyPlantAndEquipment", value: 2_140_000_000, period: TTM, accn: ACCN },
      { label: "Operating cash flow", tag: "NetCashProvidedByUsedInOperatingActivities", value: 2_740_000_000, period: TTM, accn: ACCN },
    ],
    debt_cash: [
      { label: "Total debt", tag: "LongTermDebt", value: 4_413_200_000, period: AT, accn: ACCN },
      { label: "Cash and cash equivalents", tag: "CashAndCashEquivalentsAtCarryingValue", value: 1_298_000_000, period: AT, accn: ACCN },
    ],
    maturities_liquidity: [
      { label: "Debt due within 12 months", tag: "DebtCurrent", value: 610_000_000, period: AT, accn: ACCN },
      { label: "Cash and cash equivalents", tag: "CashAndCashEquivalentsAtCarryingValue", value: 1_298_000_000, period: AT, accn: ACCN },
    ],
    margin_compression: [
      { label: "Operating income", tag: "OperatingIncomeLoss", value: 482_000_000, period: TTM, accn: ACCN },
      { label: "Revenue", tag: "Revenues", value: 4_190_000_000, period: TTM, accn: ACCN },
    ],
  }[id];
  return {
    id, status, value, display, note,
    previous: prev ? { value: prev[0], display: prev[1], period: "Q2 2026 (April to June)" } : null,
    thresholds: { watch: T[id].watch, pressure: T[id].pressure },
    period: isFlow ? TTM : AT,
    formula: T[id].formula,
    inputs: status === "unreported" ? inputs.map((x) => ({ ...x, tag: null, value: null, accn: null })) : inputs,
  };
}

const wall: MaturityWall = {
  status: "reported", asOf: "2026-09-30", period: AT, accn: ACCN, note: null, total: 4_410_000_000,
  buckets: [
    ["Next 12 months", "LongTermDebtMaturitiesRepaymentsOfPrincipalInNextTwelveMonths", 610e6],
    ["Year 2", "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearTwo", 840e6],
    ["Year 3", "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearThree", 1180e6],
    ["Year 4", "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFour", 720e6],
    ["Year 5", "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFive", 0],
    ["After year 5", "LongTermDebtMaturitiesRepaymentsOfPrincipalAfterYearFive", 1060e6],
  ].map(([label, tag, value]) => ({ label: label as string, tag: tag as string, value: value as number })),
};

const wallMissing: MaturityWall = {
  status: "unreported", asOf: null, period: AT, accn: null, total: null,
  note: "No complete maturity schedule within 400 days of the period end. Tags missing: LongTermDebtMaturitiesRepaymentsOfPrincipalAfterYearFive",
  buckets: wall.buckets.map((b) => ({ ...b, value: null })),
};

const filing = (type: "10-K" | "10-Q", accn: string, filedOn: string, periodEnd: string) =>
  ({ type, accessionNumber: accn, filedOn, periodEnd, url: `https://www.sec.gov/Archives/edgar/data/1234567/${accn.replace(/-/g, "")}/` });

const snaps: [string, ReturnType<typeof filing>, number, number, number, [number, number, number, number]][] = [
  ["Q3 2026 (July to September)", filing("10-Q", ACCN, "2026-11-04", "2026-09-30"), 4.41e9, 1.30e9, 0.61e9, [0.78, 3.4, 0.47, -1.4]],
  ["Q2 2026 (April to June)", filing("10-Q", "0001234567-26-000081", "2026-08-04", "2026-06-30"), 4.32e9, 1.49e9, 0.66e9, [0.71, 2.9, 0.44, -0.6]],
  ["Q1 2026 (January to March)", filing("10-Q", "0001234567-26-000044", "2026-05-05", "2026-03-31"), 4.21e9, 1.56e9, 0.64e9, [0.68, 2.7, 0.41, -0.3]],
  ["Q4 2025 (October to December)", filing("10-K", "0001234567-26-000012", "2026-02-18", "2025-12-31"), 4.15e9, 1.66e9, 0.63e9, [0.64, 2.5, 0.38, 0.2]],
];
const status = (id: IndicatorId, v: number): Status => {
  const t = T[id]; const beyond = (x: number) => (id === "margin_compression" ? v < x : v > x);
  return beyond(t.pressure) ? "pressure" : beyond(t.watch) ? "watch" : "ok";
};
const disp = (id: IndicatorId, v: number) =>
  id === "debt_cash" ? `${v.toFixed(1)}×` : id === "margin_compression" ? `${v > 0 ? "+" : ""}${v.toFixed(1)} pp`.replace("-", "−") : `${Math.round(v * 100)}%`;
const IDS: IndicatorId[] = ["capex_ocf", "debt_cash", "maturities_liquidity", "margin_compression"];

const history: Snapshot[] = snaps.map(([label, f, debt, cash, cur, vals], i) => ({
  label, filing: f,
  denominators: { cash, debt, currentDebt: cur, ocfTtm: 2.74e9, revenueTtm: 4.19e9 },
  maturities: wall,
  indicators: IDS.map((id, n) => {
    const prev = snaps[i + 1]?.[5][n];
    return ind(id, status(id, vals[n]), vals[n], disp(id, vals[n]), prev === undefined ? null : [prev, disp(id, prev)]);
  }),
}));

/** Typical company: one pressure, two watch, one below. */
export const nrmc: Company = {
  ticker: "nrmc", name: "Northridge Materials Corporation", cik: "0001234567",
  filing: history[0].filing, denominators: history[0].denominators, indicators: history[0].indicators,
  maturities: wall, history,
};

/** Every edge case at once. */
export const edge: Company = {
  ...nrmc,
  ticker: "edge", name: "Edge Case Holdings Inc.",
  maturities: wallMissing,
  indicators: [
    ind("capex_ocf", "pressure", null, null, [0.92, "92%"], "Operating cash flow is negative"),
    ind("debt_cash", "unreported", null, null, null, "Total debt: No reported value. Tags tried: LongTermDebt, LongTermDebtNoncurrent + LongTermDebtCurrent, DebtLongtermAndShorttermCombinedAmount"),
    ind("maturities_liquidity", "pressure", 0.91, "91%", [0.48, "48%"]),
    ind("margin_compression", "pressure", -9.3, "−9.3 pp", [-4.1, "−4.1 pp"]),
  ],
  history: [{ ...history[0], maturities: wallMissing }],
};

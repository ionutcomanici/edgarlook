// Release notes, newest first. A definition change always has an entry here.
export interface ReleaseNote { version: string; date: string; title: string; changed: string[]; why: string; affected: string[] }

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: "1.1.0",
    date: "4 December 2026",
    title: "Debt maturity schedule",
    changed: [
      "Six new inputs read the scheduled principal repayments by year (next 12 months, years 2 to 5, after year 5), all from one balance date.",
      "A schedule older than 400 days before the period end is not shown. A gap of more than 5% between the buckets and total debt is flagged for review.",
    ],
    why: "The maturities indicator covers only the next twelve months; the schedule shows when the rest of the debt falls due.",
    affected: ["None of the four indicators. The schedule is shown beside them."],
  },
  {
    version: "1.0.0",
    date: "4 December 2026",
    title: "Launch definitions",
    changed: [
      "Four indicators: capital spending vs operating cash flow, debt vs cash, maturities vs liquidity, operating margin compression.",
      "Candidate tags, thresholds and period rules as listed on the methodology pages.",
    ],
    why: "First published version.",
    affected: ["capex_ocf", "debt_cash", "maturities_liquidity", "margin_compression"],
  },
];

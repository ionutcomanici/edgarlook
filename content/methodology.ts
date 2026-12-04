// Methodology text. Formulas, thresholds and tag lists are not here: pages render them from
// lib/indicators/definitions.ts so they cannot drift from the computation.
import type { IndicatorId } from "@/lib/contract";

export const OVERVIEW: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: "source",
    title: "Where the data comes from",
    paragraphs: [
      "Every figure comes from SEC EDGAR, the filing system of the United States Securities and Exchange Commission. Companies file Form 10-K once a year and Form 10-Q for each other quarter, with the financial statements tagged in XBRL.",
      "The site reads the SEC's company facts interface, which holds every tagged figure that applies to the whole company. It does not hold figures per debt instrument, lender or customer, or tags a company invents for itself, so nothing is built on them.",
    ],
  },
  {
    id: "value",
    title: "How a value is built",
    paragraphs: [
      "Each input has a list of candidate tags in a fixed order. The first tag that reports every period the calculation needs is used, and all periods in one calculation come from that same tag.",
      "A tag is used only after a person has checked its value against the filing for at least one company. Nothing is estimated, interpolated or taken from a related tag.",
    ],
  },
  {
    id: "periods",
    title: "Periods",
    paragraphs: [
      "Cash-flow and income figures cover twelve months. After a Form 10-K the annual figure is used; after a Form 10-Q, twelve months are the last completed fiscal year plus the current year to date minus the prior year to date. Quarters are never summed.",
      "Balance-sheet figures are taken at the filing's balance date. Period labels use calendar months, such as \"Twelve months to 30 September 2026\", never a bare fiscal quarter.",
    ],
  },
  {
    id: "restatements",
    title: "Restatements and amendments",
    paragraphs: [
      "When a figure is restated in a later filing, the latest filed value for that exact period is used, period by period. Amended filings (forms ending in /A) are not used in this version.",
    ],
  },
  {
    id: "missing",
    title: "Missing-tag policy",
    paragraphs: [
      "When no candidate tag reports the needed value, or a period rule fails, the indicator is shown as not reported. The card names every tag that was tried and links the filing, so the absence can be checked.",
    ],
  },
  {
    id: "thresholds",
    title: "Thresholds are conventions of this site",
    paragraphs: [
      "Watch and pressure thresholds are conventions chosen for this site, not accounting standards and not judgements about a company. Each threshold carries a sentence explaining it. Comparisons are strict: a value exactly at a threshold is below it.",
    ],
  },
  {
    id: "versions",
    title: "Definition versions",
    paragraphs: [
      "Formulas, thresholds and candidate tag lists live in code and are never edited from an interface. A change bumps the definition version: patch for a new candidate tag, minor for a threshold, major for a formula. Every computed value carries the version it was computed with.",
    ],
  },
  {
    id: "not-covered",
    title: "What is not covered",
    paragraphs: [
      "Companies that file under IFRS or report in other currencies (Forms 20-F and 40-F), banks and insurers, market prices, composite scores, debt by instrument or lender, and customer concentration.",
    ],
  },
];

// Formula as a fraction, in words, per indicator.
export const FRACTION: Record<IndicatorId, { top: string; bottom: string; note?: string }> = {
  capex_ocf: { top: "Capital expenditure, twelve months", bottom: "Operating cash flow, twelve months" },
  debt_cash: { top: "Total debt, at balance date", bottom: "Cash and cash equivalents, at balance date" },
  maturities_liquidity: { top: "Debt due within 12 months, at balance date", bottom: "Cash and cash equivalents, at balance date" },
  margin_compression: { top: "Operating margin, twelve months", bottom: "", note: "minus the mean annual operating margin of the last 3 completed fiscal years, in percentage points" },
};

export const PERIODS_USED: Record<IndicatorId, string> = {
  capex_ocf: "Both inputs cover twelve months, from the same tag across every period used.",
  debt_cash: "Both inputs are balance-sheet values at the filing's balance date.",
  maturities_liquidity: "Both inputs are balance-sheet values at the filing's balance date.",
  margin_compression: "Twelve-month operating income and revenue for the current margin; annual figures for each of the 3 completed fiscal years before the current one for the baseline.",
};

export const EDGE_CASES: Record<IndicatorId, string[]> = {
  capex_ocf: ["Operating cash flow zero or negative: the state is pressure, no ratio is shown, and the note says \"Operating cash flow is negative\" or \"zero\"."],
  debt_cash: ["Reported cash zero: the state is pressure, no ratio is shown, and the note says \"Reported cash is zero\"."],
  maturities_liquidity: ["Reported cash zero: the state is pressure, no ratio is shown, and the note says \"Reported cash is zero\"."],
  margin_compression: ["Fewer than 3 completed fiscal years: not reported, note \"Insufficient history\".", "Reported revenue zero in any year: not reported."],
};

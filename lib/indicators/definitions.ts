import type { IndicatorId } from "@/lib/contract";

// Changing any formula, threshold or candidate list bumps this.
// Patch: new candidate of the same concept. Minor: threshold. Major: formula.
export const DEFINITION_VERSION = "1.1.0"; // 1.1.0: maturity wall added (new inputs, no formula change)

// Inner array = sum, both required.
export const CANDIDATES = {
  ocf: ["NetCashProvidedByUsedInOperatingActivities", "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations"],
  capex: ["PaymentsToAcquirePropertyPlantAndEquipment", "PaymentsToAcquireProductiveAssets", "PaymentsForCapitalImprovements"],
  debt: ["LongTermDebt", ["LongTermDebtNoncurrent", "LongTermDebtCurrent"], "DebtLongtermAndShorttermCombinedAmount"],
  cash: ["CashAndCashEquivalentsAtCarryingValue", "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents"],
  currentDebt: ["LongTermDebtCurrent", "DebtCurrent"],
  operatingIncome: ["OperatingIncomeLoss"],
  revenue: ["RevenueFromContractWithCustomerExcludingAssessedTax", "RevenueFromContractWithCustomerIncludingAssessedTax", "Revenues", "SalesRevenueNet"],
} as const;

export type InputId = keyof typeof CANDIDATES;
export type Candidate = string | readonly string[];

export const INPUT_LABELS: Record<InputId, string> = {
  ocf: "Operating cash flow",
  capex: "Capital expenditure",
  debt: "Total debt",
  cash: "Cash and cash equivalents",
  currentDebt: "Debt due within 12 months",
  operatingIncome: "Operating income",
  revenue: "Revenue",
};

// Warned about in the verification report, never added (that would be a definition change).
export const SHORT_TERM_WARN_TAGS = ["ShortTermBorrowings", "CommercialPaper"] as const;

export const INDICATORS: Record<IndicatorId, { label: string; formula: string; watch: number; pressure: number }> = {
  capex_ocf: {
    label: "Capital spending vs operating cash flow",
    formula: "TTM capital expenditure ÷ TTM operating cash flow",
    watch: 0.7, pressure: 1.0,
  },
  debt_cash: {
    label: "Debt vs cash",
    formula: "Total debt ÷ cash, at balance date",
    watch: 2, pressure: 3,
  },
  maturities_liquidity: {
    label: "Maturities vs liquidity",
    formula: "Debt due within 12 months ÷ cash, at balance date",
    watch: 0.35, pressure: 0.5,
  },
  margin_compression: {
    label: "Operating margin compression",
    formula: "TTM operating margin minus the mean annual operating margin of the last 3 completed fiscal years",
    watch: -2, pressure: -5,
  },
};

export const INDICATOR_ORDER: IndicatorId[] = ["capex_ocf", "debt_cash", "maturities_liquidity", "margin_compression"];

// Maturity wall: scheduled principal repayments, one tag per bucket, no alternatives.
// All buckets must come from the same balance date; a missing bucket makes the whole wall unreported.
export const MATURITY_BUCKETS = [
  { label: "Next 12 months", tag: "LongTermDebtMaturitiesRepaymentsOfPrincipalInNextTwelveMonths" },
  { label: "Year 2", tag: "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearTwo" },
  { label: "Year 3", tag: "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearThree" },
  { label: "Year 4", tag: "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFour" },
  { label: "Year 5", tag: "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFive" },
  { label: "After year 5", tag: "LongTermDebtMaturitiesRepaymentsOfPrincipalAfterYearFive" },
] as const;

/** Report warning when the buckets differ from total debt by more than this share (principal vs carrying amount). */
export const MATURITY_SUM_TOLERANCE = 0.05;

/** A schedule older than this, measured back from the filing's period end, is not shown. */
export const MATURITY_MAX_AGE_DAYS = 400;

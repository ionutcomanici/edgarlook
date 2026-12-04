// Tickers on which a human checked the (input, tag) value against the filing.
// A pair verified on one ticker counts for every ticker.
export const VERIFIED: Record<string, Record<string, string[]>> = {
  debt: {
    LongTermDebt: ["aapl"],
    // META 10-Q, 22 Oct 2026, Note on debt: "Long-term debt, non-current 80,922" and "Less: Long-term debt, current (2,747)".
    LongTermDebtNoncurrent: ["meta"],
    LongTermDebtCurrent: ["meta"],
  },
  currentDebt: { LongTermDebtCurrent: ["aapl"] },
  operatingIncome: { OperatingIncomeLoss: ["aapl"] },
  revenue: {
    RevenueFromContractWithCustomerExcludingAssessedTax: ["aapl"],
    // NVDA 10-Q, 26 Aug 2026, Statements of Income: "Revenue", six months 177,837 (2026) and 90,805 (2025).
    Revenues: ["nvda"],
  },
  ocf: { NetCashProvidedByUsedInOperatingActivities: ["aapl"] },
  cash: { CashAndCashEquivalentsAtCarryingValue: ["aapl"] },
  maturities: {
    LongTermDebtMaturitiesRepaymentsOfPrincipalInNextTwelveMonths: ["aapl"],
    LongTermDebtMaturitiesRepaymentsOfPrincipalInYearTwo: ["aapl"],
    LongTermDebtMaturitiesRepaymentsOfPrincipalInYearThree: ["aapl"],
    LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFour: ["aapl"],
    LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFive: ["aapl"],
    LongTermDebtMaturitiesRepaymentsOfPrincipalAfterYearFive: ["aapl"],
  },
  capex: {
    PaymentsToAcquirePropertyPlantAndEquipment: ["nrmc", "aapl"],
    // AMZN 10-Q, 30 Oct 2026: "Purchases of property and equipment", 9M 2025 (92,297) and 9M 2026 (175,670); gross, proceeds not netted.
    PaymentsToAcquireProductiveAssets: ["amzn"],
  },
};

export const isVerified = (input: string, tag: string) => (VERIFIED[input]?.[tag]?.length ?? 0) > 0;

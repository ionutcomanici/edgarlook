// Tickers on which a human checked the (input, tag) value against the filing.
// A pair verified on one ticker counts for every ticker.
export const VERIFIED: Record<string, Record<string, string[]>> = {
  debt: { LongTermDebt: ["aapl"] },
  currentDebt: { LongTermDebtCurrent: ["aapl"] },
  operatingIncome: { OperatingIncomeLoss: ["aapl"] },
  revenue: { RevenueFromContractWithCustomerExcludingAssessedTax: ["aapl"] },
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

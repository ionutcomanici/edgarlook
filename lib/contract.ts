// Types shared by script and site. The only file data and interface sessions share.
export type Status = "ok" | "watch" | "pressure" | "unreported";
export type IndicatorId = "capex_ocf" | "debt_cash" | "maturities_liquidity" | "margin_compression";

export interface Input { label: string; tag: string | null; value: number | null; period: string; accn: string | null }

export interface Indicator {
  id: IndicatorId;
  status: Status;
  value: number | null;          // ratio as a decimal; margin in percentage points
  display: string | null;        // "78%", "3.4×", "−1.4 pp"
  previous: { value: number | null; display: string | null; period: string } | null; // filing before the latest, free
  thresholds: { watch: number; pressure: number };
  period: string;                // label from the period table
  formula: string;
  inputs: Input[];               // every input with its tag: this is the traceability
  note: string | null;           // required whenever value is null
}

export interface Filing { type: "10-K" | "10-Q"; accessionNumber: string; filedOn: string; periodEnd: string; url: string }
export interface Denominators { cash: number | null; debt: number | null; currentDebt: number | null; ocfTtm: number | null; revenueTtm: number | null }

/** Scheduled principal repayments by year, all from one balance date. */
export interface MaturityWall {
  status: "reported" | "unreported";
  asOf: string | null;           // balance date the buckets come from (latest 10-K for most companies)
  period: string;                // "At 31 December 2025"
  accn: string | null;
  buckets: { label: string; tag: string; value: number | null }[];
  total: number | null;          // sum of buckets
  note: string | null;           // required when unreported; names the tags missing
}

/** One past filing, same computation as the latest. Feeds the period tabs and historical charts. */
export interface Snapshot {
  label: string;                 // "Q3 2026 (July to September)"
  filing: Filing;
  denominators: Denominators;
  indicators: Indicator[];       // fixed order; `previous` filled from the filing before this one
  maturities: MaturityWall;
}

export interface Company {
  ticker: string; name: string; cik: string;
  filing: Filing;
  denominators: Denominators;
  indicators: Indicator[];       // fixed order: capex_ocf, debt_cash, maturities_liquidity, margin_compression
  maturities: MaturityWall;
  history: Snapshot[];           // newest first, latest filing included, at most HISTORY_DEPTH entries
}

export interface DataFile { generatedAt: string; definitionVersion: string; companies: Company[] }

import { SEC_USER_AGENT } from "@/config/site";
import type { CompanyFacts, TickerEntry } from "./types";

const GAP_MS = 150; // sequential, at most 10 requests per second
let last = 0;

async function secGet<T>(url: string): Promise<T> {
  if (!SEC_USER_AGENT) throw new Error("SEC_USER_AGENT is not set");
  const wait = last + GAP_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
  const res = await fetch(url, { headers: { "User-Agent": SEC_USER_AGENT, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return (await res.json()) as T;
}

export const padCik = (cik: string | number) => String(cik).padStart(10, "0");

export async function tickerMap(): Promise<Map<string, TickerEntry>> {
  const raw = await secGet<Record<string, { cik_str: number; ticker: string; title: string }>>(
    "https://www.sec.gov/files/company_tickers.json",
  );
  const map = new Map<string, TickerEntry>();
  for (const e of Object.values(raw)) {
    map.set(e.ticker.toLowerCase(), { cik: padCik(e.cik_str), ticker: e.ticker.toLowerCase(), name: e.title });
  }
  return map;
}

export const companyFacts = (cik: string) =>
  secGet<CompanyFacts>(`https://data.sec.gov/api/xbrl/companyfacts/CIK${padCik(cik)}.json`);

export interface Submissions {
  name: string;
  filings: { recent: { accessionNumber: string[]; form: string[]; filingDate: string[]; reportDate: string[] } };
}
export const submissions = (cik: string) =>
  secGet<Submissions>(`https://data.sec.gov/submissions/CIK${padCik(cik)}.json`);

export const filingUrl = (cik: string, accn: string) =>
  `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${accn.replace(/-/g, "")}/`;

import type { Submissions } from "./fetch";

export interface FilingEntry { form: "10-K" | "10-Q"; accn: string; filedOn: string; periodEnd: string }

/** 10-K and 10-Q filings, newest first. Amendments skipped. */
export function periodicFilings(sub: Submissions): FilingEntry[] {
  const r = sub.filings.recent;
  const out: FilingEntry[] = [];
  for (let i = 0; i < r.form.length; i++) {
    const form = r.form[i];
    if (form !== "10-K" && form !== "10-Q") continue;
    out.push({ form, accn: r.accessionNumber[i], filedOn: r.filingDate[i], periodEnd: r.reportDate[i] });
  }
  return out.sort((a, b) => b.filedOn.localeCompare(a.filedOn));
}

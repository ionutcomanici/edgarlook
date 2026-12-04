// argv and file writing only. Usage: npm run build-data -- [--draft] [<ticker> ...]  (no tickers: config/companies.ts)
import { mkdirSync, writeFileSync } from "node:fs";
import type { Company, DataFile } from "@/lib/contract";
import { companyFacts, filingUrl, periodicFilings, submissions, tickerMap } from "@/lib/edgar";
import { COMPANIES } from "@/config/companies";
import { DEFINITION_VERSION, INDICATORS, computeCompany, type FilingResult } from "@/lib/indicators";

const fmt = (v: number | null) => (v === null ? "—" : v.toLocaleString("en-US"));

function section(title: string, r: FilingResult): string[] {
  const lines = [`### ${title}`, "", "| Input | Tag | Value | Period | accn | Verified | Detail |", "| --- | --- | ---: | --- | --- | --- | --- |"];
  for (const l of r.log) {
    lines.push(`| ${l.input} | ${l.tag ?? "—"} | ${fmt(l.value)} | ${l.period} | ${l.accn ?? "—"} | ${l.verified === null ? "—" : l.verified ? "yes" : "**no**"} | ${l.detail} |`);
  }
  lines.push("", "| Indicator | Status | Value | Raw | Note |", "| --- | --- | ---: | ---: | --- |");
  for (const i of r.indicators) {
    lines.push(`| ${INDICATORS[i.id].label} | ${i.status} | ${i.display ?? "—"} | ${i.value ?? "—"} | ${i.note ?? ""} |`);
  }
  for (const w of r.warnings) lines.push("", `> Warning: ${w}`);
  return [...lines, ""];
}

async function main() {
  const args = process.argv.slice(2);
  const draft = args.includes("--draft");
  const argTickers = args.filter((a) => !a.startsWith("--")).map((t) => t.toLowerCase());
  const tickers = argTickers.length ? argTickers : COMPANIES;

  const map = await tickerMap();
  const report = [`# Verification report`, "", `Generated ${new Date().toISOString()} · definition ${DEFINITION_VERSION} · ${draft ? "draft" : "verified pairs only"}`, ""];
  const companies: Company[] = [];
  const summary: string[] = ["| Ticker | Form | Period end | capex_ocf | debt_cash | maturities | margin | Maturity wall | Unverified inputs | Warnings |", "| --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: |"];
  const body: string[] = [];

  for (const t of tickers) {
    process.stdout.write(`${t} `);
    try {
    const e = map.get(t);
    if (!e) { body.push(`## ${t.toUpperCase()}`, "", "Skipped: not in company_tickers.json", ""); summary.push(`| ${t.toUpperCase()} | skipped | | | | | | | |`); continue; }
    const sub = await submissions(e.cik);
    const cf = await companyFacts(e.cik);
    if (!cf.facts["us-gaap"]) { body.push(`## ${t.toUpperCase()}`, "", "Skipped: no us-gaap facts", ""); summary.push(`| ${t.toUpperCase()} | skipped | | | | | | | |`); continue; }
    const filings = periodicFilings(sub);
    const latest = filings[0];
    if (!latest) { body.push(`## ${t.toUpperCase()}`, "", "Skipped: no 10-K or 10-Q", ""); summary.push(`| ${t.toUpperCase()} | skipped | | | | | | | |`); continue; }
    const url = (accn: string) => filingUrl(e.cik, accn);
    const { company, results } = computeCompany(cf, { ticker: t, name: sub.name, cik: e.cik, url }, filings, draft);
    const now = results[0];
    companies.push(company);
    body.push(`## ${t.toUpperCase()} · ${sub.name}`, "", `Form ${latest.form} filed ${latest.filedOn}, period end ${latest.periodEnd}, ${latest.accn} · ${url(latest.accn)}`, "");
    // History overview: one row per snapshot, so a jump between filings is visible at a glance.
    body.push(`### History (${company.history.length} filings)`, "", "| Period | Form | accn | capex_ocf | debt_cash | maturities | margin |", "| --- | --- | --- | --- | --- | --- | --- |");
    for (const h of company.history) {
      body.push(`| ${h.label} | ${h.filing.type} | ${h.filing.accessionNumber} | ${h.indicators.map((i) => `${i.status} ${i.display ?? ""}`.trim()).join(" | ")} |`);
    }
    body.push("");
    results.slice(0, company.history.length).forEach((r, i) =>
      body.push(...section(`${i === 0 ? "Latest" : "History"}: ${r.label} (Form ${filings[i].form}, ${filings[i].accn})`, r)));
    const unverified = now.log.filter((l) => l.verified === false).length;
    summary.push(`| ${t.toUpperCase()} | ${latest.form} | ${latest.periodEnd} | ${company.indicators.map((i) => `${i.status} ${i.display ?? ""}`.trim()).join(" | ")} | ${company.maturities.status === "reported" ? `at ${company.maturities.asOf}` : "unreported"} | ${unverified} | ${now.warnings.length} |`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      body.push(`## ${t.toUpperCase()}`, "", `Skipped: error ${msg}`, "");
      summary.push(`| ${t.toUpperCase()} | — | — | error | | | | | |`);
    }
  }
  console.log();
  report.push("## Summary", "", ...summary, "", ...body);

  mkdirSync("scripts/out", { recursive: true });
  writeFileSync("scripts/out/verification.md", report.join("\n"));
  console.log(`wrote scripts/out/verification.md (${companies.length} companies)`);
  if (draft) return; // draft never writes the data file
  const data: DataFile = { generatedAt: new Date().toISOString(), definitionVersion: DEFINITION_VERSION, companies };
  writeFileSync("data/companies.json", JSON.stringify(data, null, 2) + "\n");
  console.log(`wrote data/companies.json`);
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });

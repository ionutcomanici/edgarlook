import { CANDIDATES } from "@/lib/indicators/definitions";
import { companyFacts, days, periods, tickerMap, usdFacts } from "@/lib/edgar";

async function main() {
  const ticker = process.argv[2]?.toLowerCase();
  if (!ticker) { console.error("usage: npm run list-tags -- <ticker>"); process.exit(1); }

  const entry = (await tickerMap()).get(ticker);
  if (!entry) { console.error(`${ticker}: not in company_tickers.json`); process.exit(1); }
  const cf = await companyFacts(entry.cik);
  console.log(`${entry.ticker.toUpperCase()}  ${cf.entityName}  CIK ${entry.cik}`);
  if (!cf.facts["us-gaap"]) { console.log("skipped: no us-gaap facts"); process.exit(0); }

  const tags = new Set(Object.values(CANDIDATES).flat(2) as string[]);
  for (const [input, list] of Object.entries(CANDIDATES)) {
    console.log(`\n== ${input}`);
    for (const tag of (list as readonly (string | readonly string[])[]).flat()) {
      const ps = periods(usdFacts(cf, tag)).slice(0, 12);
      if (!ps.length) { console.log(`  ${tag}: absent`); continue; }
      console.log(`  ${tag}:`);
      for (const f of ps) {
        const span = f.start ? `${f.start} → ${f.end} (${days(f)}d)` : `at ${f.end}`;
        console.log(`    ${span.padEnd(34)} ${f.val.toLocaleString("en-US").padStart(20)}  ${f.form.padEnd(5)} ${f.accn}  filed ${f.filed}`);
      }
    }
  }
  for (const t of ["ShortTermBorrowings", "CommercialPaper"]) {
    if (usdFacts(cf, t).length && !tags.has(t)) console.log(`\nnote: also reports ${t}`);
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });

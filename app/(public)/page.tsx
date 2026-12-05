import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_NAME } from "@/config/site";
import { CompanySearch } from "@/components/company-search";
import { publishedCompanies } from "@/lib/ui/data";
import { longDate } from "@/lib/ui/format";

// Home: one sentence, a search over covered names, six example companies. Nothing else.
export default function Home() {
  const companies = publishedCompanies();
  const entries = companies.map((c) => ({ ticker: c.ticker, name: c.name }));
  return (
    <div className="mx-auto flex max-w-page flex-col gap-10 px-page-margin-mobile py-12 sm:px-page-margin sm:py-20">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg">
          Four risk indicators for each company, computed from its own SEC filings.
        </h1>
        <p className="text-body-lg text-secondary-text">
          {SITE_NAME} reads Form 10-K and 10-Q filings in SEC EDGAR and shows every tag and value behind each figure.
        </p>
        <div className="w-full max-w-xl"><CompanySearch entries={entries} /></div>
        <Link href="/companies" className="inline-flex h-12 items-center gap-2 border border-input bg-card px-4 text-label-lg hover:bg-fill">
          All {companies.length} companies<ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>

      <section id="companies" aria-labelledby="examples" className="flex flex-col gap-4">
        <h2 id="examples" className="border-b border-rule pb-3 font-display text-headline-md">Covered companies</h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.slice(0, 6).map((c) => (
            <li key={c.ticker}>
              <Link href={`/${c.ticker}`} className="flex h-full flex-col gap-2 border border-rule bg-card p-5 hover:border-accent-solid">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-title-md">{c.name}</span>
                  <span className="font-mono text-mono-sm uppercase text-accent-solid">{c.ticker}</span>
                </span>
                <span className="text-body-sm text-secondary-text">Form {c.filing.type} filed {longDate(c.filing.filedOn)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

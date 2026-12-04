import type { Metadata } from "next";
import { NotCovered } from "@/components/not-covered";
import { Header, SiteFooter, SkipLink } from "@/components/site-shell";
import { publishedCompanies, searchEntries } from "@/lib/ui/data";

export const metadata: Metadata = { title: "Not covered", robots: { index: false } };

// Every unknown address lands here, including an unknown /<ticker> (company pages use dynamicParams = false).
export default function NotFound() {
  const covered = publishedCompanies().map((c) => c.ticker);
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <Header />
      <main id="main" className="mx-auto w-full max-w-page flex-1 px-page-margin-mobile py-12 sm:px-page-margin sm:py-20">
        <NotCovered covered={covered} entries={searchEntries()} />
      </main>
      <SiteFooter />
    </div>
  );
}

"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { CaptureForm } from "@/components/capture-form";
import { CompanySearch, type SearchEntry } from "@/components/company-search";

/**
 * Same page for a search miss and an unknown /<ticker>. The ticker comes from the address, because the
 * 404 page is static. A covered ticker typed in capitals is sent to its lowercase page.
 * The form stores a coverage request (kind "coverage_request"); nothing is emailed before confirmation.
 */
export function NotCovered({ covered, entries }: { covered: string[]; entries: SearchEntry[] }) {
  const path = usePathname() ?? "/";
  const router = useRouter();
  const segments = path.split("/").filter(Boolean);
  const raw = decodeURIComponent(segments[0] ?? "");
  // Only a single-segment address can be a ticker; /products/unknown is a plain 404.
  const ticker = segments.length === 1 && /^[A-Za-z.\-]{1,10}$/.test(raw) ? raw.toUpperCase() : null;

  useEffect(() => {
    if (ticker && covered.includes(ticker.toLowerCase()) && raw !== ticker.toLowerCase()) router.replace(`/${ticker.toLowerCase()}`);
  }, [ticker, raw, covered, router]);

  if (!ticker) {
    return (
      <div className="flex max-w-2xl flex-col gap-6">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg">Page not found</h1>
        <p className="text-body-lg text-secondary-text">This address does not match a page on the site.</p>
        <CompanySearch entries={entries} />
        <p className="text-body-sm"><Link href="/" className="text-accent-solid underline underline-offset-4">Home</Link></p>
      </div>
    );
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-display-lg-mobile sm:text-display-lg">{ticker} is not covered yet.</h1>
      <p className="text-body-lg text-secondary-text">Coverage requests are counted.</p>
      <CaptureForm ticker={ticker.toLowerCase()} kind="coverage_request" label="Notify me when it is added" button="Notify me" />
      <p className="text-body-sm"><Link href="/" className="text-accent-solid underline underline-offset-4">Search covered companies</Link></p>
    </div>
  );
}

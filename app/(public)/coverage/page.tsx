import type { Metadata } from "next";
import { CaptureForm } from "@/components/capture-form";
import { PageShell, prose } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Request coverage",
  description: "Why coverage is limited, and how requests decide which companies are added.",
  alternates: { canonical: "/coverage" },
};

export default function Coverage() {
  return (
    <PageShell crumbs={[["Home", "/"], ["Request coverage"]]} title="Request coverage" intro="A company is published only when every input it uses rests on a tag a person has checked against a filing.">
      <p className={prose}>Each new tag is verified once, by reading the filing, and then counts for every company that reports it. Coverage grows as tags are verified, so companies are added in batches rather than all at once.</p>
      <p className={prose}>Requests are counted per ticker and decide which tags are verified next. The list of requested tickers is not published.</p>
      <p className={prose}>Companies filing under IFRS or in another currency, banks and insurers are outside this version.</p>
      <CaptureForm kind="coverage_request" askTicker label="Ticker and email address" button="Request coverage" />
    </PageShell>
  );
}

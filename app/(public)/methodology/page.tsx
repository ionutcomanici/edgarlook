import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { INDICATOR_COPY } from "@/content/indicators";
import { OVERVIEW } from "@/content/methodology";
import { PageShell, prose } from "@/components/page-shell";
// Read-only constants: shown exactly as the computation uses them.
import { DEFINITION_VERSION, INDICATORS, INDICATOR_ORDER } from "@/lib/indicators/definitions";

export const metadata: Metadata = {
  title: "Methodology",
  description: "Where the figures come from, how each value is built, periods, restatements, missing tags, thresholds and definition versions.",
  alternates: { canonical: "/methodology" },
};

export default function Methodology() {
  return (
    <PageShell
      crumbs={[["Home", "/"], ["Methodology"]]}
      title="Methodology"
      kicker={<p className="font-mono text-mono-sm text-secondary-text">Definition version {DEFINITION_VERSION}</p>}
      intro="Four indicators, computed the same way for every company from its own SEC filings. This page describes the rules; each indicator has its own page with the formula, thresholds and candidate tags."
    >
      <nav aria-label="On this page" className="flex flex-wrap gap-x-6 gap-y-2 text-body-sm">
        {OVERVIEW.map((s) => <a key={s.id} href={`#${s.id}`} className="text-accent-solid underline underline-offset-4">{s.title}</a>)}
      </nav>
      {OVERVIEW.map((s) => (
        <section key={s.id} id={s.id} className="flex scroll-mt-24 flex-col gap-3">
          <h2 className="font-display text-headline-lg">{s.title}</h2>
          {s.paragraphs.map((p, i) => <p key={i} className={prose}>{p}</p>)}
          {s.id === "versions" && (
            <p className={prose}>The current version is <span className="font-mono">{DEFINITION_VERSION}</span>. <Link href="/release-notes" className="text-accent-solid underline underline-offset-4">Release notes</Link> list every change.</p>
          )}
          {s.id === "value" && (
            <p className={prose}><Link href="/methodology/tags" className="text-accent-solid underline underline-offset-4">Tag mapping</Link> lists every candidate tag and how many companies it is verified on.</p>
          )}
        </section>
      ))}
      <section aria-labelledby="indicators" className="flex flex-col gap-4">
        <h2 id="indicators" className="font-display text-headline-lg">The four indicators</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {INDICATOR_ORDER.map((id) => (
            <Link key={id} href={`/methodology/${id}`} className="group flex flex-col gap-2 border border-rule bg-card p-5 hover:border-accent-solid">
              <span className="flex items-center justify-between gap-3">
                <span className="text-title-md">{INDICATOR_COPY[id].label}</span>
                <ArrowRight aria-hidden className="size-4 text-accent-solid" />
              </span>
              <span className="text-body-sm text-secondary-text">{INDICATORS[id].formula}</span>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

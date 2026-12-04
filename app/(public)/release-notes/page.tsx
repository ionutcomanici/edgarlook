import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { RELEASE_NOTES } from "@/content/release-notes";

export const metadata: Metadata = {
  title: "Release notes",
  description: "Every change to the indicator definitions: version, date, what changed, why, and which indicators it affects.",
  alternates: { canonical: "/release-notes" },
};

export default function ReleaseNotes() {
  return (
    <PageShell crumbs={[["Home", "/"], ["Release notes"]]} title="Release notes" intro="Every change to formulas, thresholds or candidate tags, newest first. Every computed value carries the definition version it was computed with.">
      {RELEASE_NOTES.map((n) => (
        <section key={n.version} id={`v${n.version}`} aria-labelledby={`h-${n.version}`} className="flex max-w-3xl scroll-mt-24 flex-col gap-3 border-b border-rule pb-8">
          <a href={`#v${n.version}`} className="w-fit font-mono text-mono-sm text-accent-solid">v{n.version} · {n.date}</a>
          <h2 id={`h-${n.version}`} className="font-display text-headline-lg">{n.title}</h2>
          <h3 className="text-label-md uppercase text-secondary-text">What changed</h3>
          <ul className="ml-5 list-disc text-body-lg">{n.changed.map((c) => <li key={c}>{c}</li>)}</ul>
          <h3 className="text-label-md uppercase text-secondary-text">Why</h3>
          <p className="text-body-lg">{n.why}</p>
          <h3 className="text-label-md uppercase text-secondary-text">Indicators affected</h3>
          <p className="font-mono text-mono-sm">{n.affected.join(", ")}</p>
        </section>
      ))}
    </PageShell>
  );
}

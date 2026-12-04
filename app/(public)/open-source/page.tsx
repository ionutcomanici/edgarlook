import type { Metadata } from "next";
import { Code2, Coffee } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { KOFI_URL, OPEN_SOURCE, REPO_URL } from "@/content/pages";

export const metadata: Metadata = {
  title: "Open source",
  description: "No paid plan. Every page, figure and alert is free, and the code is public under the MIT licence. Voluntary support on Ko-fi covers running costs.",
  alternates: { canonical: "/open-source" },
};

export default function OpenSource() {
  return (
    <PageShell crumbs={[["Home", "/"], ["Open source"]]} title={OPEN_SOURCE.title} intro={OPEN_SOURCE.intro}>
      <div className="flex flex-wrap gap-3">
        <a href={REPO_URL} className="inline-flex h-12 items-center gap-2 bg-accent-solid px-4 text-label-lg text-white hover:bg-accent-hover">
          <Code2 aria-hidden className="size-4" />Source code on GitHub
        </a>
        <a href={KOFI_URL} className="inline-flex h-12 items-center gap-2 border border-input bg-card px-4 text-label-lg hover:bg-fill">
          <Coffee aria-hidden className="size-4" />Support on Ko-fi
        </a>
      </div>
      {OPEN_SOURCE.sections.map((s) => (
        <section key={s.heading} className="flex max-w-3xl flex-col gap-3">
          <h2 className="font-display text-headline-lg">{s.heading}</h2>
          {s.paragraphs.map((p, i) => <p key={i} className="text-body-lg">{p}</p>)}
        </section>
      ))}
    </PageShell>
  );
}

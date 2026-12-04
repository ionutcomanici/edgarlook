import type { Page } from "@/content/pages";
import { PageShell } from "@/components/page-shell";

/** Text page from content/: breadcrumb, title, date, intro, sections. */
export function ProsePage({ page }: { page: Page }) {
  return (
    <PageShell
      crumbs={[["Home", "/"], [page.title]]}
      title={page.title}
      kicker={<p className="font-mono text-mono-sm text-secondary-text">Last updated {page.updated}</p>}
      intro={page.intro}
    >
      {page.sections.map((s) => (
        <section key={s.heading} className="flex max-w-3xl flex-col gap-3">
          <h2 className="font-display text-headline-md">{s.heading}</h2>
          {s.paragraphs.map((p, i) => <p key={i} className="text-body-lg">{p}</p>)}
        </section>
      ))}
    </PageShell>
  );
}

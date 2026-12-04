import Link from "next/link";
import { cn } from "@/lib/utils";

/** Breadcrumb: Home › … › current page (the last item is plain text). */
export function Breadcrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-body-sm text-secondary-text">
      {items.map(([label, href], i) => (
        <span key={label} className="inline-flex items-center gap-2">
          {i > 0 && <span aria-hidden>›</span>}
          {href ? <Link href={href} className="underline underline-offset-4 hover:text-accent-solid">{label}</Link> : <span className="text-foreground">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

/** Text page frame: breadcrumb, h1, optional kicker and intro, then content. */
export function PageShell({ crumbs, title, kicker, intro, children, wide }: {
  crumbs: [string, string?][]; title: string; kicker?: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <article className="mx-auto flex max-w-page flex-col gap-10 px-page-margin-mobile py-10 sm:px-page-margin sm:py-14">
      <header className="flex flex-col gap-4 border-b border-rule pb-8">
        <Breadcrumb items={crumbs} />
        {kicker}
        <h1 className={cn("font-display text-display-lg-mobile sm:text-display-lg", !wide && "max-w-3xl")}>{title}</h1>
        {intro && <div className="max-w-3xl text-body-lg text-secondary-text">{intro}</div>}
      </header>
      {children}
    </article>
  );
}

/** Section with a small accent label and an h2. */
export function Section({ label, title, children, id }: { label?: string; title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className="flex scroll-mt-24 flex-col gap-4">
      {label && <span className="font-mono text-mono-sm uppercase text-accent-solid">{label}</span>}
      <h2 id={id ? `${id}-h` : undefined} className="font-display text-headline-lg">{title}</h2>
      {children}
    </section>
  );
}

export const prose = "max-w-3xl text-body-lg";

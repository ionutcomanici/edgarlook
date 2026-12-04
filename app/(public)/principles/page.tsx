import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { PRINCIPLES } from "@/content/principles";

export const metadata: Metadata = {
  title: "Honest by design",
  description: "Six rules the product keeps, and where each can be checked.",
  alternates: { canonical: "/principles" },
};

export default function Principles() {
  return (
    <PageShell crumbs={[["Home", "/"], ["Honest by design"]]} title="Honest by design" intro="Six rules the product keeps. Each one links to the place where it can be checked.">
      <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="flex flex-col gap-2 border border-rule bg-card p-5">
            <span className="font-mono text-mono-sm text-accent-solid">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="text-title-md">{p.title}</h2>
            <p className="text-body-md text-secondary-text">{p.text}</p>
            <Link href={p.check[1]} className="mt-auto w-fit text-body-sm text-accent-solid underline underline-offset-4">{p.check[0]}</Link>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}

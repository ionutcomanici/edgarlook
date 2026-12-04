import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CANDIDATES, DEFINITION_VERSION, INPUT_LABELS, MATURITY_BUCKETS, type InputId } from "@/lib/indicators/definitions";
import { verifiedOn } from "@/lib/ui/inputs";

export const metadata: Metadata = {
  title: "Tag mapping",
  description: "Every input with its candidate XBRL tags in order and the number of companies each is verified on.",
  alternates: { canonical: "/methodology/tags" },
};

export default function Tags() {
  const rows: { input: string; inputId: string; tags: string[]; order: number }[] = [];
  for (const [input, list] of Object.entries(CANDIDATES) as [InputId, readonly (string | readonly string[])[]][]) {
    list.forEach((t, k) => rows.push({ input: INPUT_LABELS[input], inputId: input, tags: typeof t === "string" ? [t] : [...t], order: k + 1 }));
  }
  MATURITY_BUCKETS.forEach((b, k) => rows.push({ input: `Maturity schedule: ${b.label}`, inputId: "maturities", tags: [b.tag], order: k + 1 }));

  return (
    <PageShell
      crumbs={[["Home", "/"], ["Methodology", "/methodology"], ["Tag mapping"]]}
      title="Tag mapping"
      kicker={<p className="font-mono text-mono-sm text-secondary-text">Definition version {DEFINITION_VERSION}</p>}
      intro="Every input reads the first candidate tag that reports the periods it needs. A tag counts only after a person has checked its value against a filing; a pair verified on one company counts for every company."
    >
      <div className="overflow-x-auto border border-rule bg-card">
        <Table className="min-w-[680px]">
          <TableHeader>
            <TableRow className="bg-surface hover:bg-surface">
              <TableHead className="text-label-sm uppercase text-secondary-text">Input</TableHead>
              <TableHead className="text-label-sm uppercase text-secondary-text">Order</TableHead>
              <TableHead className="text-label-sm uppercase text-secondary-text">Candidate tag</TableHead>
              <TableHead className="text-right text-label-sm uppercase text-secondary-text">Verified on</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const v = Math.min(...r.tags.map((t) => verifiedOn(r.inputId, t)));
              return (
                <TableRow key={`${r.input}-${r.order}`}>
                  <TableCell className="text-body-sm">{r.order === 1 ? r.input : ""}</TableCell>
                  <TableCell className="font-mono text-mono-sm text-accent-solid">{String(r.order).padStart(2, "0")}</TableCell>
                  <TableCell className="break-all font-mono text-mono-sm">{r.tags.join(" + ")}</TableCell>
                  <TableCell className="text-right font-mono text-mono-sm">{v ? `${v} ${v === 1 ? "company" : "companies"}` : "—"}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </PageShell>
  );
}

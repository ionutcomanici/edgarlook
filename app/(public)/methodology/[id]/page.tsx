import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { IndicatorId } from "@/lib/contract";
import { INDICATOR_COPY } from "@/content/indicators";
import { EDGE_CASES, FRACTION, PERIODS_USED } from "@/content/methodology";
import { PageShell, Section, prose } from "@/components/page-shell";
import { StatusBadge } from "@/components/status-badge";
import { ThresholdTrack } from "@/components/threshold-track";
import { CANDIDATES, DEFINITION_VERSION, INDICATORS, INDICATOR_ORDER, INPUT_LABELS } from "@/lib/indicators/definitions";
import { exampleFor } from "@/lib/ui/data";
import { full, longDate, unit } from "@/lib/ui/format";
import { INPUTS_OF, verifiedOn } from "@/lib/ui/inputs";

export const dynamicParams = false;
export const generateStaticParams = () => INDICATOR_ORDER.map((id) => ({ id }));

type Props = { params: Promise<{ id: string }> };
const isId = (s: string): s is IndicatorId => (INDICATOR_ORDER as string[]).includes(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!isId(id)) return {};
  return { title: INDICATOR_COPY[id].label, description: `${INDICATORS[id].formula}. ${INDICATOR_COPY[id].why}`, alternates: { canonical: `/methodology/${id}` } };
}

export default async function IndicatorPage({ params }: Props) {
  const { id } = await params;
  if (!isId(id)) notFound();
  const d = INDICATORS[id], copy = INDICATOR_COPY[id], f = FRACTION[id];
  const ex = exampleFor(id);
  const n = INDICATOR_ORDER.indexOf(id);
  const prev = INDICATOR_ORDER[n - 1], next = INDICATOR_ORDER[n + 1];
  const dir = id === "margin_compression" ? "Below" : "Above";

  return (
    <PageShell
      crumbs={[["Home", "/"], ["Methodology", "/methodology"], [copy.label]]}
      title={copy.label}
      kicker={<p className="font-mono text-mono-sm text-secondary-text">{id} · definition {DEFINITION_VERSION}</p>}
      intro={copy.why}
    >
      <Section label="01" title="Formula">
        <p className={prose}>{d.formula}.</p>
        <div className="flex w-fit flex-col items-center border border-rule bg-card px-6 py-4 text-body-md">
          <span>{f.top}</span>
          {f.bottom && <><span aria-hidden className="my-2 h-px w-full bg-foreground" /><span>{f.bottom}</span></>}
          {f.note && <span className="mt-2 max-w-md text-center text-body-sm text-secondary-text">{f.note}</span>}
        </div>
      </Section>

      <Section label="02" title="Thresholds">
        <dl className="grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-2 border border-rule bg-card p-4"><dt><StatusBadge status="watch" /></dt><dd className="font-mono text-mono-md">{dir.toLowerCase()} {unit(id, d.watch)}</dd></div>
          <div className="flex flex-col gap-2 border border-rule bg-card p-4"><dt><StatusBadge status="pressure" /></dt><dd className="font-mono text-mono-md">{dir.toLowerCase()} {unit(id, d.pressure)}</dd></div>
        </dl>
        <p className={prose}>{copy.threshold}</p>
        {ex && (
          <div className="max-w-xl border border-rule bg-card p-4">
            <p className="mb-2 text-body-sm text-secondary-text">The scale used on company pages, with {ex.company.name}&apos;s value ({ex.indicator.display}, {ex.indicator.period.toLowerCase()}):</p>
            <ThresholdTrack indicator={ex.indicator} />
          </div>
        )}
      </Section>

      <Section label="03" title="Candidate tags">
        <p className={prose}>For each input, the first tag that reports every period needed is used. Tags are used only once verified on at least one company.</p>
        {INPUTS_OF[id].map((input) => (
          <div key={input} className="flex max-w-3xl flex-col gap-2">
            <h3 className="text-title-md">{INPUT_LABELS[input]}</h3>
            <ol className="flex flex-col divide-y divide-rule border border-rule bg-card">
              {(CANDIDATES[input] as readonly (string | readonly string[])[]).map((t, k) => {
                const tags = typeof t === "string" ? [t] : [...t];
                const v = Math.min(...tags.map((x) => verifiedOn(input, x)));
                return (
                  <li key={k} className="flex flex-col gap-1 p-3 sm:flex-row sm:items-baseline sm:justify-between">
                    <span className="break-all font-mono text-mono-sm"><span className="text-accent-solid">{String(k + 1).padStart(2, "0")}</span> {tags.join(" + ")}{tags.length > 1 && <span className="font-sans text-body-sm text-secondary-text"> (sum, both required)</span>}</span>
                    <span className="shrink-0 text-body-sm text-secondary-text">{v ? `verified on ${v} ${v === 1 ? "company" : "companies"}` : "not verified yet"}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </Section>

      <Section label="04" title="Periods and edge cases">
        <p className={prose}>{PERIODS_USED[id]}</p>
        <ul className="ml-5 flex max-w-3xl list-disc flex-col gap-2 text-body-lg">{EDGE_CASES[id].map((e) => <li key={e}>{e}</li>)}</ul>
      </Section>

      {ex && (
        <Section label="05" title={`Example: ${ex.company.name}`}>
          <p className={prose}>
            {copy.label}: <span className="font-mono">{ex.indicator.display}</span>, {ex.indicator.period.toLowerCase()}, from Form {ex.company.filing.type} filed {longDate(ex.company.filing.filedOn)}.
          </p>
          <dl className="flex max-w-3xl flex-col gap-2 border border-rule bg-card p-4">
            {ex.indicator.inputs.map((x) => (
              <div key={x.label} className="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
                <dt className="text-body-sm">{x.label} <span className="break-all font-mono text-mono-sm text-secondary-text">{x.tag}</span></dt>
                <dd className="font-mono text-mono-sm">{full(x.value)}</dd>
              </div>
            ))}
          </dl>
          <p className="text-body-md"><Link href={`/${ex.company.ticker}`} className="text-accent-solid underline underline-offset-4">{ex.company.name} company page</Link></p>
        </Section>
      )}

      <nav aria-label="Other indicators" className="flex justify-between gap-4 border-t border-rule pt-6 text-body-md">
        {prev ? <Link href={`/methodology/${prev}`} className="text-accent-solid underline underline-offset-4">← {INDICATOR_COPY[prev].label}</Link> : <span />}
        {next ? <Link href={`/methodology/${next}`} className="text-right text-accent-solid underline underline-offset-4">{INDICATOR_COPY[next].label} →</Link> : <span />}
      </nav>
    </PageShell>
  );
}

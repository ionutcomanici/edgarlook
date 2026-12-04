import type { Metadata } from "next";
import { Braces } from "lucide-react";
import { CaptureForm } from "@/components/capture-form";
import { Band, ProductHero } from "@/components/product-page";
import { exampleFor } from "@/lib/ui/data";

export const metadata: Metadata = {
  title: "Data API and AI Connectors",
  description: "Every indicator with its tags, values and filing, as JSON and as a connector for AI assistants. Coming soon; no date is promised.",
  alternates: { canonical: "/products/api" },
};

const PLANNED = ["Indicators with their tags, values and periods", "History with definition versions", "A connector for AI assistants", "Keyed access with rate limits"];
const NOT_PLANNED = ["Whole-dataset download", "Market prices", "Estimates or ratings"];

export default function Api() {
  const ex = exampleFor("debt_cash");
  // Sample shaped like lib/contract.ts (Indicator), filled from a real published company.
  const sample = ex && {
    ticker: ex.company.ticker,
    filing: { type: ex.company.filing.type, accessionNumber: ex.company.filing.accessionNumber, filedOn: ex.company.filing.filedOn },
    indicator: { id: ex.indicator.id, value: ex.indicator.value === null ? null : Number(ex.indicator.value.toFixed(4)), display: ex.indicator.display, status: ex.indicator.status, period: ex.indicator.period,
      inputs: ex.indicator.inputs.map((x) => ({ tag: x.tag, value: x.value, accn: x.accn })) },
  };
  return (
    <>
      <ProductHero
        name="Data API and AI Connectors" status="Coming soon" icon={<Braces aria-hidden className="size-4" />}
        title="The same traced data as JSON"
        paragraph="Every indicator with its tags, values and filing, as JSON and as a connector for AI assistants. It opens when enough people ask for it. No date is promised."
        primary={["Request access", "/products/api#api-form"]} secondary={["Methodology", "/methodology"]}
        visual={sample && (
          <figure className="flex flex-col gap-2">
            <figcaption className="text-label-sm uppercase text-secondary-text">Planned response shape · values from {ex.company.name}</figcaption>
            <pre className="max-h-96 overflow-auto bg-foreground p-4 font-mono text-mono-sm text-background">{JSON.stringify(sample, null, 2)}</pre>
          </figure>
        )}
      />
      <Band label="Scope" title="Planned and not planned">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {([["Planned", PLANNED], ["Not planned", NOT_PLANNED]] as const).map(([t, items]) => (
            <div key={t} className="flex flex-col gap-3 border border-rule bg-card p-5">
              <h3 className="text-title-md">{t}</h3>
              <ul className="ml-5 list-disc text-body-md text-secondary-text">{items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </Band>
      <Band label="Waitlist" title="Request access" surface id="api-form">
        <CaptureForm kind="api_waitlist" askNote label="Email address for the opening notice" button="Request access" />
      </Band>
    </>
  );
}

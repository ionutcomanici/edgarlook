import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { CaptureForm } from "@/components/capture-form";
import { AlertPreview, Band, NumberedCard, ProductHero } from "@/components/product-page";
import { publishedCompanies } from "@/lib/ui/data";

export const metadata: Metadata = {
  title: "Filing Alerts",
  description: "One email when a followed company files its next 10-Q or 10-K, with every ratio's previous and new value and any change of state.",
  alternates: { canonical: "/products/alerts" },
};

export default function Alerts() {
  const example = publishedCompanies().find((c) => c.history.length > 1) ?? publishedCompanies()[0];
  return (
    <>
      <ProductHero
        name="Filing Alerts" status="Early access" icon={<Bell aria-hidden className="size-4" />}
        title="An email when a company files"
        paragraph="One email when a followed company files its next 10-Q or 10-K: every ratio with its previous and new value, and any change of state. Sign-ups are open now; the first emails go out with the next filing season."
        primary={["Create a free alert", "/products/alerts#alert-form"]} secondary={["Methodology", "/methodology"]}
        visual={example ? <AlertPreview company={example} /> : null}
      />
      <Band label="How it works" title="How it works">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <NumberedCard n={1} title="One company, one address">An alert follows one covered company and goes to one email address. Free, without an account.</NumberedCard>
          <NumberedCard n={2} title="Address confirmed">A confirmation link goes to the address. Nothing else is sent until it is confirmed.</NumberedCard>
          <NumberedCard n={3} title="One email per filing">One email after each new Form 10-K or 10-Q. Amendments send nothing.</NumberedCard>
        </div>
      </Band>
      <Band label="Sign up" title="Create a free alert" id="alert-form">
        <CaptureForm kind="alert" askTicker label="Company ticker and email address" button="Send confirmation link" />
      </Band>
    </>
  );
}

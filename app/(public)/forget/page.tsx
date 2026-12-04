import type { Metadata } from "next";
import { ForgetFlow } from "@/components/forget-flow";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Delete my data",
  description: "Delete an email address and every record of it.",
  alternates: { canonical: "/forget" },
  robots: { index: false },
};

export default function Forget() {
  return (
    <PageShell
      crumbs={[["Home", "/"], ["Delete my data"]]}
      title="Delete my data"
      intro="Every email carries a link that deletes the address and every record of it. Without that email, a new link goes to the address entered here."
    >
      <ForgetFlow />
    </PageShell>
  );
}

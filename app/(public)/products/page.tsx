import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { ProductsGrid } from "@/components/products-menu";

export const metadata: Metadata = {
  title: "Products",
  description: "Risk Profiles, Filing Alerts, and the Data API and AI Connectors.",
  alternates: { canonical: "/products" },
};

export default function Products() {
  return (
    <PageShell
      crumbs={[["Home", "/"], ["Products"]]}
      title="Products"
      intro="One dataset, three ways to reach it: a public page per company, an email when a company files, and, later, the same data as JSON and inside AI assistants."
      wide
    >
      <ProductsGrid />
    </PageShell>
  );
}

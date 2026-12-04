import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { publishedCompanies } from "@/lib/ui/data";

// Home and company pages only.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...publishedCompanies().map((c) => ({ url: `${SITE_URL}/${c.ticker}`, lastModified: c.filing.filedOn, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}

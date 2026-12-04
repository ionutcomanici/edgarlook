import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

// Public pages allowed; the API, the trap path and the development specimens disallowed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/export-all", "/specimen"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

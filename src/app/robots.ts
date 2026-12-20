import type { MetadataRoute } from "next";
import { appBaseUrl } from "@/lib/listing/canonical";

export default function robots(): MetadataRoute.Robots {
  const base = appBaseUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/haendler-dashboard", "/konto", "/api/"],
    },
    sitemap: [`${base}/sitemap.xml`, `${base}/vehicle-image-sitemap.xml`],
  };
}

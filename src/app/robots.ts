import type { MetadataRoute } from "next";
import { isDemo, SITE_URL } from "@/lib/env";
export default function robots(): MetadataRoute.Robots {
  if (isDemo) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/konto", "/api/", "/auth/"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}

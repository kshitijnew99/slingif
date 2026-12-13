import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app", "/login", "/signup", "/onboarding"] },
    sitemap: `${brand.url}/sitemap.xml`,
    host: brand.domain,
  };
}

import type { MetadataRoute } from "next";
import { LOCALES, localizedPath } from "@/i18n/routing";
import { PLAYBOOKS } from "@/lib/playbooks";
import { brand } from "@/lib/brand";
import { hreflangLanguages } from "@/lib/page-meta";

const ENGLISH_ONLY_PATHS = [
  "/pricing",
  "/refund-policy",
  "/small-business-lead-generation",
  "/local-business-leads",
  "/tools/businesses-near-me-without-website",
  "/without-website/restaurants",
  "/playbooks/how-to-find-businesses-without-websites",
  "/playbooks/how-to-get-web-design-clients",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const localizedPaths = [
    "/",
    "/tools",
    "/tools/website-audit",
    "/tools/lost-revenue-calculator",
    "/tools/pitch-generator",
    "/demo",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    ...PLAYBOOKS.map((p) => `/playbooks/${p.slug}`),
  ];

  const baseLastModified = new Date("2026-12-20");
  const lastModifiedByPath: Record<string, Date> = {
    "/terms": new Date("2026-12-23"),
    "/privacy": new Date("2026-12-23"),
    "/pricing": new Date("2026-12-23"),
    "/refund-policy": new Date("2026-12-23"),
  };

  const localizedEntries = localizedPaths.flatMap((path) => {
    const languages = hreflangLanguages(path);
    const lastModified = lastModifiedByPath[path] ?? baseLastModified;
    return LOCALES.map((locale) => {
      const locPath = localizedPath(path, locale);
      return {
        url: `${brand.url}${locPath === "/" ? "" : locPath}`,
        lastModified,
        alternates: { languages },
      };
    });
  });

  const englishOnlyEntries = ENGLISH_ONLY_PATHS.map((path) => ({
    url: `${brand.url}${path}`,
    lastModified: lastModifiedByPath[path] ?? baseLastModified,
    alternates: { languages: hreflangLanguages(path, true) },
  }));

  return [...localizedEntries, ...englishOnlyEntries];
}

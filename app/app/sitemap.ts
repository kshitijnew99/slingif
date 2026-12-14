import type { MetadataRoute } from "next";
import { PLAYBOOKS } from "@/lib/playbooks";
import { brand } from "@/lib/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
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
  return paths.map((path) => ({ url: `${brand.url}${path}`, lastModified: new Date("2026-12-12") }));
}

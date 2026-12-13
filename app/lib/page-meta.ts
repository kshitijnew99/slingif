import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { SITE_NAME } from "@/lib/site";

export function pageMeta(title: string, description: string, path: string, index = true): Metadata {
  const fullTitle = `${title} · ${SITE_NAME}`;
  const canonical = `${brand.url}${path === "/" ? "" : path}`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonical,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [{ url: brand.heroImage, alt: `${brand.name}: ${brand.tagline}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [brand.heroImage],
    },
  };
}

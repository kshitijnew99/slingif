import type { Lead, LeadMenuCategory, LeadReview } from "./types";

export type DemoPageId = "home" | "offerings" | "reviews" | "about" | "contact";

export type DemoCustomCopy = {
  heroHeadline?: string;
  heroSubheadline?: string;
  storyTitle?: string;
  storyBody?: string;
  offeringsSubtitle?: string;
  highlightNote?: string;
  ctaPrimary?: string;
  ctaSecondary?: string;
  faqs?: Array<{ q: string; a: string }>;
  generatedBy?: "ai" | "smart-fallback";
  provider?: string;
  generatedAt?: string;
};

export type PublishedDemoRecord = {
  slug: string;
  clerkUserId: string;
  leadId: string;
  title: string;
  niche: string;
  city: string;
  styleId: string;
  archetypeId: string;
  customCopy: DemoCustomCopy | null;
  customHtml?: string | null;
  leadSnapshot: Lead;
  watermarked: boolean;
  published: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
};

export type PublishedDemoSummary = {
  slug: string;
  url: string;
  leadId: string;
  title: string;
  niche: string;
  city: string;
  styleId: string;
  archetypeId: string;
  watermarked: boolean;
  viewCount: number;
  updatedAt: string;
};

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,78}[a-z0-9])$/;

export function isValidDemoSlug(slug: string): boolean {
  return SLUG_RE.test(slug);
}

function slugPart(raw: string, maxLen: number): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLen)
    .replace(/-+$/g, "");
}

function randomSuffix(len = 4): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function buildDemoSlug(name: string, city: string): string {
  const baseName = slugPart(name, 34) || "demo-site";
  const baseCity = slugPart(city.split(",")[0] ?? "", 18);
  const stem = baseCity ? `${baseName}-${baseCity}` : baseName;
  return `${stem.slice(0, 68).replace(/-+$/g, "")}-${randomSuffix(4)}`;
}

export function publicDemoUrl(slug: string, requestOrigin?: string): string {
  const customBase = process.env.DEMO_BASE_URL?.trim().replace(/\/+$/, "");
  if (customBase && /^https?:\/\//i.test(customBase)) {
    return `${customBase}/d/${encodeURIComponent(slug)}`;
  }
  const prodBase = "https://slingif.com";
  if (requestOrigin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(requestOrigin)) {
    return `${requestOrigin}/d/${encodeURIComponent(slug)}`;
  }
  return `${prodBase}/d/${encodeURIComponent(slug)}`;
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function cleanHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 600) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/** Strict runtime sanitizer for AI or client-supplied custom copy JSON. */
export function sanitizeCustomCopy(raw: unknown): DemoCustomCopy | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const out: DemoCustomCopy = {};

  const assign = (key: keyof Pick<
    DemoCustomCopy,
    | "heroHeadline"
    | "heroSubheadline"
    | "storyTitle"
    | "storyBody"
    | "offeringsSubtitle"
    | "highlightNote"
    | "ctaPrimary"
    | "ctaSecondary"
  >, maxLen: number) => {
    const cleaned = cleanText(obj[key], maxLen);
    if (cleaned) out[key] = cleaned;
  };

  assign("heroHeadline", 110);
  assign("heroSubheadline", 220);
  assign("storyTitle", 80);
  assign("storyBody", 420);
  assign("offeringsSubtitle", 160);
  assign("highlightNote", 180);
  assign("ctaPrimary", 36);
  assign("ctaSecondary", 28);

  if (Array.isArray(obj.faqs)) {
    const faqs = obj.faqs
      .map((item) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return null;
        const row = item as Record<string, unknown>;
        const q = cleanText(row.q, 140);
        const a = cleanText(row.a, 280);
        return q && a ? { q, a } : null;
      })
      .filter((x): x is { q: string; a: string } => x !== null)
      .slice(0, 5);
    if (faqs.length > 0) out.faqs = faqs;
  }

  if (obj.generatedBy === "ai" || obj.generatedBy === "smart-fallback") {
    out.generatedBy = obj.generatedBy;
  }
  if (typeof obj.provider === "string") {
    const p = cleanText(obj.provider, 40);
    if (p) out.provider = p;
  }
  if (typeof obj.generatedAt === "string") {
    const g = cleanText(obj.generatedAt, 40);
    if (g) out.generatedAt = g;
  }

  const hasContent = Boolean(
    out.heroHeadline ||
      out.heroSubheadline ||
      out.storyTitle ||
      out.storyBody ||
      out.offeringsSubtitle ||
      out.highlightNote ||
      out.ctaPrimary ||
      out.ctaSecondary ||
      (out.faqs && out.faqs.length > 0),
  );
  return hasContent ? out : null;
}

/** Strips unexpected fields and validates URLs/lengths before persisting a lead snapshot for public demo serving. */
export function sanitizeLeadSnapshot(raw: unknown): Lead | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const id = cleanText(obj.id, 120);
  const name = cleanText(obj.name, 140);
  if (!id || !name) return null;

  const num = (v: unknown): number | undefined =>
    typeof v === "number" && Number.isFinite(v) ? v : undefined;

  const photos = Array.isArray(obj.photos)
    ? obj.photos.map(cleanHttpUrl).filter((u): u is string => Boolean(u)).slice(0, 8)
    : undefined;

  const reviews: LeadReview[] | undefined = Array.isArray(obj.reviews)
    ? obj.reviews
        .map((r) => {
          if (!r || typeof r !== "object" || Array.isArray(r)) return null;
          const row = r as Record<string, unknown>;
          const author = cleanText(row.author, 80) || "Local customer";
          const text = cleanText(row.text, 420);
          const rating = typeof row.rating === "number" && Number.isFinite(row.rating) ? Math.max(1, Math.min(5, row.rating)) : 5;
          if (!text) return null;
          const date = cleanText(row.date, 40) || undefined;
          return { author, rating, text, ...(date ? { date } : {}) };
        })
        .filter((x): x is LeadReview => x !== null)
        .slice(0, 8)
    : undefined;

  const hours = Array.isArray(obj.hours)
    ? obj.hours.map((h) => cleanText(h, 80)).filter(Boolean).slice(0, 10)
    : undefined;

  const attributes = Array.isArray(obj.attributes)
    ? obj.attributes.map((a) => cleanText(a, 80)).filter(Boolean).slice(0, 12)
    : undefined;

  const menuItems: LeadMenuCategory[] | undefined = Array.isArray(obj.menuItems)
    ? obj.menuItems
        .map((g) => {
          if (!g || typeof g !== "object" || Array.isArray(g)) return null;
          const row = g as Record<string, unknown>;
          const category = cleanText(row.category, 60);
          const items = Array.isArray(row.items)
            ? row.items.map((it) => cleanText(it, 100)).filter(Boolean).slice(0, 12)
            : [];
          return category && items.length > 0 ? { category, items } : null;
        })
        .filter((x): x is LeadMenuCategory => x !== null)
        .slice(0, 6)
    : undefined;

  const ratingRaw = num(obj.rating);
  const reviewsCountRaw = num(obj.reviewsCount);
  const yearsRaw = num(obj.yearsInBusiness);

  return {
    id,
    name,
    category: cleanText(obj.category, 80) || "Local Business",
    address: cleanText(obj.address, 220),
    city: cleanText(obj.city, 100),
    phone: cleanText(obj.phone, 40) || undefined,
    whatsapp: cleanText(obj.whatsapp, 40) || undefined,
    website: cleanHttpUrl(obj.website),
    rating: ratingRaw !== undefined ? Math.max(0, Math.min(5, ratingRaw)) : undefined,
    reviewsCount: reviewsCountRaw !== undefined ? Math.max(0, Math.round(reviewsCountRaw)) : undefined,
    lat: num(obj.lat) ?? 0,
    lng: num(obj.lng) ?? 0,
    photosCount: num(obj.photosCount),
    yearsInBusiness: yearsRaw !== undefined && yearsRaw >= 1 && yearsRaw <= 250 ? Math.round(yearsRaw) : undefined,
    photos: photos && photos.length > 0 ? photos : undefined,
    reviews: reviews && reviews.length > 0 ? reviews : undefined,
    hours: hours && hours.length > 0 ? hours : undefined,
    attributes: attributes && attributes.length > 0 ? attributes : undefined,
    priceLevel: cleanText(obj.priceLevel, 24) || undefined,
    menuItems: menuItems && menuItems.length > 0 ? menuItems : undefined,
  };
}

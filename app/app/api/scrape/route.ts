import { auth } from "@clerk/nextjs/server";
import { countMonthlyScrapeRuns, getUserEntitlements } from "@/lib/billing-db";
import { databaseConfigured, ensureAccount, recordScrapeRun } from "@/lib/db";
import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Lead, LeadReview, ScrapeInput } from "@/lib/types";

const APIFY_TOKEN = process.env.APIFY_TOKEN;
const APIFY_ACTOR = process.env.APIFY_ACTOR ?? "compass~crawler-google-places";

const SHORT_DAYS: Record<string, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

function asHttpsUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed.startsWith("https://")) return undefined;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? trimmed : undefined;
  } catch {
    return undefined;
  }
}

function extractPhotos(it: Record<string, unknown>): string[] | undefined {
  const urls = new Set<string>();
  const addCandidate = (item: unknown) => {
    if (urls.size >= 6 || !item) return;
    const direct = asHttpsUrl(item);
    if (direct) {
      urls.add(direct);
      return;
    }
    if (typeof item === "object") {
      const obj = item as { url?: unknown; imageUrl?: unknown };
      const nested = asHttpsUrl(obj.url) ?? asHttpsUrl(obj.imageUrl);
      if (nested) urls.add(nested);
    }
  };

  for (const list of [it.imageUrls, it.images]) {
    if (Array.isArray(list)) {
      for (const entry of list) {
        addCandidate(entry);
        if (urls.size >= 6) break;
      }
    }
  }
  addCandidate(it.imageUrl);
  addCandidate(it.thumbnail);

  return urls.size > 0 ? Array.from(urls) : undefined;
}

function formatReviewerName(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const clean = raw.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  const parts = clean.split(" ");
  if (parts.length === 1) return parts[0];
  const initial = parts[parts.length - 1][0]?.toUpperCase();
  return initial ? `${parts[0]} ${initial}.` : parts[0];
}

function extractReviews(it: Record<string, unknown>): LeadReview[] | undefined {
  if (!Array.isArray(it.reviews)) return undefined;
  const out: LeadReview[] = [];
  for (const raw of it.reviews) {
    if (out.length >= 5) break;
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const rawText =
      typeof r.textTranslated === "string" && r.textTranslated.trim()
        ? r.textTranslated
        : typeof r.text === "string"
          ? r.text
          : "";
    const normalized = rawText.replace(/\s+/g, " ").trim();
    if (!normalized) continue;

    const rating =
      typeof r.stars === "number"
        ? r.stars
        : typeof r.rating === "number"
          ? r.rating
          : null;
    if (rating === null || !Number.isFinite(rating)) continue;

    const text =
      normalized.length > 260 ? `${normalized.slice(0, 259).trimEnd()}…` : normalized;
    const author =
      formatReviewerName(r.name ?? r.author ?? r.reviewerName) ?? "Verified Reviewer";
    const date =
      typeof r.publishedAtDate === "string" && r.publishedAtDate.trim()
        ? r.publishedAtDate.trim()
        : undefined;

    out.push(date ? { author, rating, text, date } : { author, rating, text });
  }
  return out.length > 0 ? out : undefined;
}

function extractHours(it: Record<string, unknown>): string[] | undefined {
  if (!Array.isArray(it.openingHours)) return undefined;
  const out: string[] = [];
  for (const raw of it.openingHours) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as { day?: unknown; hours?: unknown };
    if (typeof entry.day !== "string" || typeof entry.hours !== "string") continue;
    const dayRaw = entry.day.trim();
    const hours = entry.hours.trim();
    if (!dayRaw || !hours) continue;
    const day = SHORT_DAYS[dayRaw.toLowerCase()] ?? dayRaw;
    out.push(`${day}: ${hours}`);
  }
  return out.length > 0 ? out : undefined;
}

function extractAttributes(
  it: Record<string, unknown>,
  category: string,
  niche: string,
): string[] | undefined {
  const out: string[] = [];
  const seen = new Set<string>();
  const skip = new Set(
    [category, niche].map((s) => s.trim().toLowerCase()).filter(Boolean),
  );

  const pushAttr = (raw: unknown) => {
    if (out.length >= 6 || typeof raw !== "string") return;
    const clean = raw.replace(/\s+/g, " ").trim();
    if (!clean || clean.length > 48) return;
    const key = clean.toLowerCase();
    if (skip.has(key) || seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };

  if (
    it.additionalInfo &&
    typeof it.additionalInfo === "object" &&
    !Array.isArray(it.additionalInfo)
  ) {
    for (const [groupKey, val] of Object.entries(
      it.additionalInfo as Record<string, unknown>,
    )) {
      if (out.length >= 6) break;
      if (val === true) {
        pushAttr(groupKey);
      } else if (Array.isArray(val)) {
        for (const item of val) {
          if (out.length >= 6) break;
          if (typeof item === "string") {
            pushAttr(item);
          } else if (item && typeof item === "object") {
            for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
              if (out.length >= 6) break;
              if (v === true) pushAttr(k);
            }
          }
        }
      }
    }
  }

  if (out.length < 6 && Array.isArray(it.categories)) {
    for (const cat of it.categories) {
      if (out.length >= 6) break;
      pushAttr(cat);
    }
  }

  return out.length > 0 ? out : undefined;
}

async function loadSeed(): Promise<{ leads: Lead[] }> {
  const p = path.join(process.cwd(), "data", "leads-seed.json");
  const raw = await fs.readFile(p, "utf-8");
  const json = JSON.parse(raw);
  return { leads: json.leads as Lead[] };
}

export async function POST(req: Request) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  const input = (await req.json()) as ScrapeInput;

  // No token = serve cached seed (zero-key demo mode stays available on all plans)
  if (!APIFY_TOKEN) {
    const { leads } = await loadSeed();
    const sliced = leads.slice(0, Math.max(1, Math.min(input.count, leads.length)));
    if (databaseConfigured()) {
      await ensureAccount(userId);
      await recordScrapeRun(userId, input.niche, input.city, sliced);
    }
    return NextResponse.json({ leads: sliced });
  }

  // Server-side entitlement gate for live scraping
  const entitlements = await getUserEntitlements(userId);
  if (!entitlements.isPro || entitlements.limits.liveScrapeRunsPerMonth <= 0) {
    return NextResponse.json(
      { error: "Live searches require a Pro or Studio plan.", code: "upgrade_required", plan: entitlements.plan },
      { status: 403 },
    );
  }
  const usedRuns = await countMonthlyScrapeRuns(userId);
  if (usedRuns >= entitlements.limits.liveScrapeRunsPerMonth) {
    return NextResponse.json(
      {
        error: `Monthly live search limit reached (${entitlements.limits.liveScrapeRunsPerMonth} on ${entitlements.plan}).`,
        code: "limit_reached",
      },
      { status: 429 },
    );
  }
  const cappedCount = Math.max(1, Math.min(Number(input.count) || 12, entitlements.limits.maxLeadsPerRun));

  try {
    const runRes = await fetch(
      `https://api.apify.com/v2/acts/${APIFY_ACTOR}/run-sync-get-dataset-items?token=${APIFY_TOKEN}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          searchStringsArray: [`${input.niche} in ${input.city}`],
          maxCrawledPlacesPerSearch: cappedCount,
          language: "en",
        }),
      },
    );
    if (!runRes.ok) throw new Error("Search failed");
    const items = (await runRes.json()) as Array<Record<string, unknown>>;

    const leads: Lead[] = items.slice(0, cappedCount).map((it, i) => {
      const category = String(it.categoryName ?? input.niche);
      return {
        id: `live-${String(i + 1).padStart(2, "0")}`,
        name: String(it.title ?? it.name ?? "Unknown"),
        category,
        address: String(it.address ?? ""),
        city: input.city,
        phone: it.phone ? String(it.phone) : undefined,
        whatsapp: it.phone ? String(it.phone) : undefined,
        email: undefined,
        website: it.website ? String(it.website) : undefined,
        rating: typeof it.totalScore === "number" ? (it.totalScore as number) : undefined,
        reviewsCount: typeof it.reviewsCount === "number" ? (it.reviewsCount as number) : undefined,
        lat: typeof (it.location as { lat?: number })?.lat === "number" ? (it.location as { lat: number }).lat : 19.06,
        lng: typeof (it.location as { lng?: number })?.lng === "number" ? (it.location as { lng: number }).lng : 72.83,
        photosCount: typeof it.imagesCount === "number" ? (it.imagesCount as number) : undefined,
        photos: extractPhotos(it),
        reviews: extractReviews(it),
        hours: extractHours(it),
        attributes: extractAttributes(it, category, input.niche),
        priceLevel: typeof it.price === "string" && it.price.trim() ? it.price.trim() : undefined,
      };
    });

    if (databaseConfigured()) {
      await ensureAccount(userId);
      await recordScrapeRun(userId, input.niche, input.city, leads);
    }
    return NextResponse.json({ leads });
  } catch {
    const { leads } = await loadSeed();
    const sliced = leads.slice(0, input.count);
    if (databaseConfigured()) {
      await ensureAccount(userId);
      await recordScrapeRun(userId, input.niche, input.city, sliced);
    }
    return NextResponse.json({ leads: sliced });
  }
}

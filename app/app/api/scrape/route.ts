import { auth } from "@clerk/nextjs/server";
import { getUserEntitlements } from "@/lib/billing-db";
import {
  databaseConfigured,
  ensureAccount,
  finalizeScrapeRun,
  releaseScrapeRun,
  reserveLiveScrapeRun,
  upsertSavedLeadsForRun,
} from "@/lib/db";
import { computeDedupeKey, computeStableLeadId } from "@/lib/leads-store";
import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Lead, LeadReview, SavedLeadsUpsertStats, ScrapeInput } from "@/lib/types";

const APIFY_TOKEN = process.env.APIFY_TOKEN;
const APIFY_ACTOR = process.env.APIFY_ACTOR ?? "compass~crawler-google-places";
const MAX_TERM_LENGTH = 100;
const DEMO_RATE_LIMIT = 20;
const DEMO_RATE_WINDOW_MS = 60_000;

// ponytail: isolate-local sliding window resets on cold start and isn't shared across PoPs;
// upgrade to a Cloudflare Rate Limiting rule (or Durable Object) when traffic scales.
const demoHits = new Map<string, number[]>();

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return Math.max(min, Math.min(max, Math.trunc(fallback)));
  return Math.max(min, Math.min(max, Math.trunc(num)));
}

function cleanTerm(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, MAX_TERM_LENGTH);
}

function cleanOptionalStr(value: unknown, maxLen = 160): string | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return String(value).slice(0, maxLen);
  if (typeof value !== "string") return undefined;
  const trimmed = value.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed.slice(0, maxLen) : undefined;
}

function checkDemoRateLimit(userId: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - DEMO_RATE_WINDOW_MS;
  if (demoHits.size > 1000) {
    for (const [k, ts] of demoHits) {
      if (ts.length === 0 || ts[ts.length - 1] <= cutoff) demoHits.delete(k);
    }
  }
  const recent = (demoHits.get(userId) ?? []).filter((t) => t > cutoff);
  if (recent.length >= DEMO_RATE_LIMIT) {
    demoHits.set(userId, recent);
    const retryAfterSec = Math.max(1, Math.ceil((recent[0] + DEMO_RATE_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  recent.push(now);
  demoHits.set(userId, recent);
  return { allowed: true, retryAfterSec: 0 };
}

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
  const leads = (json.leads as Lead[]).map((lead) => ({ ...lead, source: "demo" as const }));
  return { leads };
}

export async function POST(req: Request) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  let rawInput: Partial<ScrapeInput>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    rawInput = parsed as Partial<ScrapeInput>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const niche = cleanTerm(rawInput.niche);
  const city = cleanTerm(rawInput.city);
  if (!niche || !city) {
    return NextResponse.json({ error: "Niche and city are required." }, { status: 400 });
  }

  // No token = serve cached seed (zero-key demo mode stays available on all plans, never writes to saved_leads)
  if (!APIFY_TOKEN) {
    const limit = checkDemoRateLimit(userId);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many demo searches. Please wait a minute.", code: "rate_limited" },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
      );
    }
    const { leads } = await loadSeed();
    const maxSeed = Math.max(1, leads.length);
    const sliced = leads.slice(0, clampInt(rawInput.count, maxSeed, 1, maxSeed));
    return NextResponse.json({
      leads: sliced,
      source: "demo",
      runId: null,
      country: "",
      planAtTime: "free",
      savedStats: null,
    });
  }

  // Server-side entitlement gate for live scraping
  const entitlements = await getUserEntitlements(userId);
  if (entitlements.limits.liveScrapeRunsPerMonth <= 0) {
    return NextResponse.json(
      { error: "Live searches require a Pro or Studio plan.", code: "upgrade_required", plan: entitlements.plan },
      { status: 403 },
    );
  }
  const cappedCount = clampInt(rawInput.count, 12, 1, Math.max(1, entitlements.limits.maxLeadsPerRun));

  let reservationId: string | null = null;
  if (databaseConfigured()) {
    await ensureAccount(userId);
    reservationId = await reserveLiveScrapeRun(
      userId,
      niche,
      city,
      entitlements.limits.liveScrapeRunsPerMonth,
      { planAtTime: entitlements.plan },
    );
    if (!reservationId) {
      return NextResponse.json(
        {
          error:
            entitlements.plan === "free"
              ? `You've used all ${entitlements.limits.liveScrapeRunsPerMonth} free live searches this month. Upgrade to Pro for 25 searches/month.`
              : `Monthly live search limit reached (${entitlements.limits.liveScrapeRunsPerMonth} on ${entitlements.plan}).`,
          code: "limit_reached",
        },
        { status: 429 },
      );
    }
  }

  try {
    const runRes = await fetch(
      `https://api.apify.com/v2/acts/${encodeURIComponent(APIFY_ACTOR)}/run-sync-get-dataset-items`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${APIFY_TOKEN}`,
        },
        signal: AbortSignal.timeout(25_000),
        body: JSON.stringify({
          searchStringsArray: [`${niche} in ${city}`],
          maxCrawledPlacesPerSearch: cappedCount,
          language: "en",
        }),
      },
    );
    if (!runRes.ok) throw new Error("Search failed");
    const items = (await runRes.json()) as Array<Record<string, unknown>>;
    const nowIso = new Date().toISOString();
    const seenIds = new Set<string>();
    const leads: Lead[] = [];

    for (const it of items.slice(0, cappedCount)) {
      const category = String(it.categoryName ?? niche);
      const name = String(it.title ?? it.name ?? "Unknown");
      const address = String(it.address ?? "");
      const phone = it.phone ? String(it.phone) : undefined;
      const website = it.website ? String(it.website) : undefined;
      const placeId = cleanOptionalStr(it.placeId ?? it.place_id ?? it.cid, 200);
      const country = cleanOptionalStr(it.countryCode ?? it.country, 80);

      const dedupeKey = computeDedupeKey({
        placeId,
        name,
        address,
        city,
        phone,
        whatsapp: phone,
        website,
      });
      const id = computeStableLeadId({ dedupeKey, source: "live" });
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      leads.push({
        id,
        dedupeKey,
        placeId,
        country,
        source: "live",
        firstRunId: reservationId ?? undefined,
        lastRunId: reservationId ?? undefined,
        runIds: reservationId ? [reservationId] : undefined,
        firstSeenAt: nowIso,
        lastSeenAt: nowIso,
        archived: false,
        name,
        category,
        address,
        city,
        phone,
        whatsapp: phone,
        email: undefined,
        website,
        rating: typeof it.totalScore === "number" ? (it.totalScore as number) : undefined,
        reviewsCount: typeof it.reviewsCount === "number" ? (it.reviewsCount as number) : undefined,
        lat: typeof (it.location as { lat?: number })?.lat === "number" ? (it.location as { lat: number }).lat : 19.06,
        lng: typeof (it.location as { lng?: number })?.lng === "number" ? (it.location as { lng: number }).lng : 72.83,
        photosCount: typeof it.imagesCount === "number" ? (it.imagesCount as number) : undefined,
        photos: extractPhotos(it),
        reviews: extractReviews(it),
        hours: extractHours(it),
        attributes: extractAttributes(it, category, niche),
        priceLevel: typeof it.price === "string" && it.price.trim() ? it.price.trim() : undefined,
      });
    }

    const primaryCountry = leads.find((l) => l.country)?.country ?? "";
    let savedStats: SavedLeadsUpsertStats | null = null;
    if (reservationId) {
      await finalizeScrapeRun(reservationId, leads.length, leads, {
        country: primaryCountry,
        planAtTime: entitlements.plan,
      });
      try {
        savedStats = await upsertSavedLeadsForRun(
          userId,
          reservationId,
          niche,
          city,
          primaryCountry,
          leads,
          entitlements.limits.maxSavedLeads,
          nowIso,
        );
      } catch (err) {
        console.error(
          "[scrape] upsertSavedLeadsForRun failed",
          err instanceof Error ? err.name : "UnknownError",
        );
        savedStats = {
          ok: false,
          addedCount: 0,
          updatedCount: 0,
          skippedForLimit: 0,
          savedTotal: 0,
          limit: entitlements.limits.maxSavedLeads,
          limitMessage: "Leads fetched, but saving to your library failed. Please retry.",
        };
      }
    }

    return NextResponse.json({
      leads,
      source: "live",
      runId: reservationId,
      country: primaryCountry,
      planAtTime: entitlements.plan,
      savedStats,
    });
  } catch {
    if (reservationId) {
      await releaseScrapeRun(reservationId).catch(() => {});
    }
    const { leads } = await loadSeed();
    const maxSeed = Math.max(1, leads.length);
    const sliced = leads.slice(0, clampInt(cappedCount, 1, 1, maxSeed));
    return NextResponse.json({
      leads: sliced,
      source: "demo",
      runId: null,
      country: "",
      planAtTime: "free",
      savedStats: null,
    });
  }
}

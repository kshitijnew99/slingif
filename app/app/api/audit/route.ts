import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { Lead, AuditResult } from "@/lib/types";
import { estimateLostRevenuePerMonth } from "@/lib/revenue";
import seedFile from "@/data/leads-seed.json";

const PSI_KEY = process.env.GOOGLE_PAGESPEED_KEY;
const seedAudits = seedFile.audits as Record<string, AuditResult>;
const MAX_PSI_BYTES = 2_000_000;
const MAX_URL_LENGTH = 500;
const AUDIT_RATE_LIMIT = 15;
const AUDIT_AUTH_RATE_LIMIT = 60;
const AUDIT_RATE_WINDOW_MS = 60_000;

// ponytail: isolate-local sliding window resets on cold start and isn't shared across PoPs;
// upgrade to a Cloudflare Rate Limiting rule (or Durable Object) when traffic scales.
const auditHits = new Map<string, number[]>();

function getClientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function checkRateLimit(key: string, maxRequests: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - AUDIT_RATE_WINDOW_MS;
  if (auditHits.size > 1000) {
    for (const [k, ts] of auditHits) {
      if (ts.length === 0 || ts[ts.length - 1] <= cutoff) auditHits.delete(k);
    }
  }
  const recent = (auditHits.get(key) ?? []).filter((t) => t > cutoff);
  if (recent.length >= maxRequests) {
    auditHits.set(key, recent);
    const retryAfterSec = Math.max(1, Math.ceil((recent[0] + AUDIT_RATE_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  recent.push(now);
  auditHits.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function isBlockedHost(rawHostname: string): boolean {
  const host = rawHostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return true;
  }
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  if (host.includes(":")) {
    if (
      host === "::1" ||
      host === "::" ||
      host.startsWith("::ffff:") ||
      /^(fc|fd)[0-9a-f]{2}:/i.test(host) ||
      /^fe[89ab][0-9a-f]:/i.test(host)
    ) {
      return true;
    }
  }
  return false;
}

function validateWebsiteUrl(raw: unknown): { ok: true; url?: string } | { ok: false } {
  if (raw === undefined || raw === null) return { ok: true, url: undefined };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, url: undefined };
  if (trimmed.length > MAX_URL_LENGTH) return { ok: false };
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return { ok: false };
  if (isBlockedHost(parsed.hostname)) return { ok: false };
  return { ok: true, url: parsed.toString() };
}

async function readJsonWithCap(res: Response, maxBytes: number): Promise<Record<string, unknown> | null> {
  const lenHeader = res.headers.get("content-length");
  if (lenHeader) {
    const len = Number(lenHeader);
    if (Number.isFinite(len) && len > maxBytes) return null;
  }
  let text: string;
  if (res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let bytes = 0;
    const parts: string[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    text = parts.join("");
  } else {
    text = await res.text();
    if (new TextEncoder().encode(text).byteLength > maxBytes) return null;
  }
  const parsed: unknown = JSON.parse(text);
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : null;
}

async function pagespeed(url: string): Promise<{ score: number; loadTimeMs: number }> {
  if (!PSI_KEY) return { score: 0, loadTimeMs: 0 };
  const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=PERFORMANCE&key=${PSI_KEY}`;
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return { score: 0, loadTimeMs: 0 };
    const j = (await readJsonWithCap(res, MAX_PSI_BYTES)) as {
      lighthouseResult?: {
        categories?: { performance?: { score?: number } };
        audits?: { "largest-contentful-paint"?: { numericValue?: number } };
      };
    } | null;
    if (!j) return { score: 0, loadTimeMs: 0 };
    const score = Math.round((j.lighthouseResult?.categories?.performance?.score ?? 0) * 100);
    const lcp = j.lighthouseResult?.audits?.["largest-contentful-paint"]?.numericValue ?? 0;
    return { score, loadTimeMs: Math.round(lcp) };
  } catch {
    return { score: 0, loadTimeMs: 0 };
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  const limit = userId
    ? checkRateLimit(`user:${userId}`, AUDIT_AUTH_RATE_LIMIT)
    : checkRateLimit(`ip:${getClientIp(req)}`, AUDIT_RATE_LIMIT);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many audit requests. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let body: { lead?: unknown };
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    body = parsed as { lead?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.lead || typeof body.lead !== "object" || Array.isArray(body.lead)) {
    return NextResponse.json({ error: "Missing lead object." }, { status: 400 });
  }
  const lead = body.lead as Partial<Lead>;
  if (typeof lead.id !== "string" || !lead.id.trim()) {
    return NextResponse.json({ error: "Missing lead id." }, { status: 400 });
  }

  // Seed has rich pre-written audits for demo — use if id matches
  if (Object.hasOwn(seedAudits, lead.id)) {
    return NextResponse.json({ audit: seedAudits[lead.id] });
  }

  const websiteCheck = validateWebsiteUrl(lead.website);
  if (!websiteCheck.ok) {
    return NextResponse.json({ error: "Invalid website URL." }, { status: 400 });
  }
  const websiteUrl = websiteCheck.url;

  // Fallback: real PageSpeed call or empty result
  const hasWebsite = Boolean(websiteUrl);
  let score = 0;
  let loadTimeMs = 0;
  if (websiteUrl) {
    const r = await pagespeed(websiteUrl);
    score = r.score;
    loadTimeMs = r.loadTimeMs;
  }

  const gaps: string[] = [];
  if (!hasWebsite) gaps.push("No website at all");
  if (hasWebsite && PSI_KEY && score < 50) gaps.push(`${score} PageSpeed (mobile)`);
  if (hasWebsite && loadTimeMs > 4000) gaps.push(`${(loadTimeMs / 1000).toFixed(1)}s load time`);
  if (!lead.whatsapp) gaps.push("No WhatsApp click-to-chat");
  gaps.push("No online booking", "No schema markup", "Weak local SEO");

  const estLostRevenuePerMonth = estimateLostRevenuePerMonth(lead.reviewsCount ?? 30, hasWebsite);

  const audit: AuditResult = {
    leadId: lead.id,
    pageSpeedScore: score,
    hasWebsite,
    mobileFriendly: PSI_KEY ? score > 60 : true,
    https: websiteUrl ? websiteUrl.startsWith("https:") : false,
    hasSchema: false,
    loadTimeMs,
    gaps,
    biggestGap: hasWebsite
      ? loadTimeMs > 0
        ? `Site loads in ${(loadTimeMs / 1000).toFixed(1)}s. Modern build fixes this overnight.`
        : `Outdated site with no booking flow. A modern build with WhatsApp booking converts visitors into customers.`
      : `${lead.reviewsCount ?? 0} reviews, zero web presence. Losing booking-ready customers to businesses that show up on Google search.`,
    estLostRevenuePerMonth,
  };
  return NextResponse.json({ audit });
}

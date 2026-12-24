import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";
import {
  databaseConfigured,
  ensureAccount,
  readPrefsForUser,
  readStateForUser,
  writePrefsForUser,
  writeStateForUser,
} from "@/lib/db";
import { normalizeOfferCurrency } from "@/lib/currency";
import { DEFAULT_PREFS, type Prefs } from "@/lib/session";

const MAX_BODY_BYTES = 1_500_000;
const PG_INT_MAX = 2_147_483_647;

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return Math.max(min, Math.min(max, Math.trunc(fallback)));
  return Math.max(min, Math.min(max, Math.trunc(num)));
}

function cleanPrefs(input: Partial<Prefs>): Prefs {
  const language = input.language === "english" ? "english" : "hinglish";
  return {
    ...DEFAULT_PREFS,
    niches: Array.isArray(input.niches) ? input.niches.map(String).slice(0, 8) : DEFAULT_PREFS.niches,
    city: String(input.city ?? DEFAULT_PREFS.city).slice(0, 120),
    count: clampInt(input.count, DEFAULT_PREFS.count, 1, 100),
    name: String(input.name ?? "").slice(0, 120),
    email: String(input.email ?? "").slice(0, 180),
    whatsapp: String(input.whatsapp ?? "").slice(0, 40),
    offerPrice: clampInt(input.offerPrice, 0, 0, PG_INT_MAX),
    offerCurrency: normalizeOfferCurrency(input.offerCurrency, language),
    language,
    dailyLimit: clampInt(input.dailyLimit, DEFAULT_PREFS.dailyLimit, 1, 200),
    platform: String(input.platform ?? DEFAULT_PREFS.platform).slice(0, 40),
    onboardingDone: Boolean(input.onboardingDone),
    applyOnboardingTarget: Boolean(input.applyOnboardingTarget),
  };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  await ensureAccount(userId);
  const [prefs, state] = await Promise.all([readPrefsForUser(userId), readStateForUser(userId)]);
  return NextResponse.json({ prefs, state });
}

export async function PUT(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Workspace data is too large" }, { status: 413 });
    }
  }

  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Workspace data is too large" }, { status: 413 });
  }

  let body: { prefs?: unknown; state?: unknown };
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    body = parsed as { prefs?: unknown; state?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  await ensureAccount(userId);
  if (body.prefs && typeof body.prefs === "object" && !Array.isArray(body.prefs)) {
    await writePrefsForUser(userId, cleanPrefs(body.prefs as Partial<Prefs>));
  }
  if (body.state && typeof body.state === "object") {
    const encoded = JSON.stringify(body.state);
    if (new TextEncoder().encode(encoded).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Workspace data is too large" }, { status: 413 });
    }
    const entitlements = await getUserEntitlements(userId);
    const stateObj = body.state as { leads?: unknown[]; runs?: unknown[] };
    const savedLeads = Array.isArray(stateObj.leads) ? stateObj.leads.length : 0;
    const savedRuns = Array.isArray(stateObj.runs) ? stateObj.runs.length : 0;
    if (savedLeads > entitlements.limits.maxSavedLeads || savedRuns > entitlements.limits.maxSavedRuns) {
      return NextResponse.json(
        { error: `Plan limit exceeded for ${entitlements.plan}. Upgrade to save more leads or projects.`, code: "limit_reached" },
        { status: 403 },
      );
    }
    await writeStateForUser(userId, body.state);
  }
  return NextResponse.json({ ok: true });
}

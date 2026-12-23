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

function cleanPrefs(input: Partial<Prefs>): Prefs {
  const language = input.language === "english" ? "english" : "hinglish";
  return {
    ...DEFAULT_PREFS,
    niches: Array.isArray(input.niches) ? input.niches.map(String).slice(0, 8) : DEFAULT_PREFS.niches,
    city: String(input.city ?? DEFAULT_PREFS.city).slice(0, 120),
    count: Math.max(1, Math.min(100, Number(input.count) || DEFAULT_PREFS.count)),
    name: String(input.name ?? "").slice(0, 120),
    email: String(input.email ?? "").slice(0, 180),
    whatsapp: String(input.whatsapp ?? "").slice(0, 40),
    offerPrice: Math.max(0, Number(input.offerPrice) || 0),
    offerCurrency: normalizeOfferCurrency(input.offerCurrency, language),
    language,
    dailyLimit: Math.max(1, Math.min(200, Number(input.dailyLimit) || DEFAULT_PREFS.dailyLimit)),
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
  const body = (await req.json()) as { prefs?: Partial<Prefs>; state?: unknown };
  await ensureAccount(userId);
  if (body.prefs) await writePrefsForUser(userId, cleanPrefs(body.prefs));
  if (body.state && typeof body.state === "object") {
    const encoded = JSON.stringify(body.state);
    if (encoded.length > 1_500_000) return NextResponse.json({ error: "Workspace data is too large" }, { status: 413 });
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

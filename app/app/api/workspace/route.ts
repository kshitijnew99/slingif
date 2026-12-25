import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";
import {
  countActiveSavedLeads,
  databaseConfigured,
  ensureAccount,
  listSavedLeads,
  listSavedRuns,
  readPrefsForUser,
  readStateForUser,
  syncSavedLeadPatches,
  writePrefsForUser,
  writeStateForUser,
} from "@/lib/db";
import { normalizeOfferCurrency } from "@/lib/currency";
import {
  buildCompactWorkspaceState,
  isDemoLead,
  normalizeLegacyWorkspaceState,
} from "@/lib/leads-store";
import { DEFAULT_PREFS, type Prefs } from "@/lib/session";
import type { AuditResult, Lead, SavedLeadPatch } from "@/lib/types";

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

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function countNonArchivedLiveLeads(stateObj: Record<string, unknown>): number {
  if (stateObj.leadsById && typeof stateObj.leadsById === "object" && !Array.isArray(stateObj.leadsById)) {
    let total = 0;
    for (const val of Object.values(stateObj.leadsById as Record<string, unknown>)) {
      if (!val || typeof val !== "object") continue;
      const lead = val as Partial<Lead>;
      if (isDemoLead(lead) || lead.archived) continue;
      total += 1;
    }
    return total;
  }
  if (Array.isArray(stateObj.leads)) {
    let total = 0;
    for (const val of stateObj.leads) {
      if (!val || typeof val !== "object") continue;
      const lead = val as Partial<Lead>;
      if (isDemoLead(lead) || lead.archived) continue;
      total += 1;
    }
    return total;
  }
  return 0;
}

function countLiveRuns(stateObj: Record<string, unknown>): number {
  if (!Array.isArray(stateObj.runs)) return 0;
  let total = 0;
  for (const val of stateObj.runs) {
    if (!val || typeof val !== "object") continue;
    const run = val as { mode?: unknown };
    if (run.mode === "demo") continue;
    total += 1;
  }
  return total;
}

function collectSavedLeadPatches(stateObj: Record<string, unknown>): Array<{ id: string } & SavedLeadPatch> {
  const byId = new Map<string, { id: string } & SavedLeadPatch>();
  const ensure = (id: string) => {
    let entry = byId.get(id);
    if (!entry) {
      entry = { id };
      byId.set(id, entry);
    }
    return entry;
  };

  const auditsObj = {
    ...asRecord(stateObj.audits),
    ...asRecord(stateObj.auditsById),
  };
  for (const [id, auditVal] of Object.entries(auditsObj)) {
    if (!id || isDemoLead({ id }) || !auditVal || typeof auditVal !== "object") continue;
    ensure(id).audit = auditVal as AuditResult;
  }

  const metaObj = asRecord(stateObj.meta);
  for (const [id, metaVal] of Object.entries(metaObj)) {
    if (!id || isDemoLead({ id }) || !metaVal || typeof metaVal !== "object") continue;
    ensure(id).outreachState = metaVal as Record<string, unknown>;
  }

  const stylesObj = asRecord(stateObj.selectedStyles);
  const archetypesObj = asRecord(stateObj.selectedArchetypes);
  const buildIds = new Set([...Object.keys(stylesObj), ...Object.keys(archetypesObj)]);
  for (const id of buildIds) {
    if (!id || isDemoLead({ id })) continue;
    const buildState: Record<string, unknown> = {};
    if (typeof stylesObj[id] === "string") buildState.styleId = stylesObj[id];
    if (typeof archetypesObj[id] === "string") buildState.archetypeId = archetypesObj[id];
    if (Object.keys(buildState).length > 0) {
      ensure(id).buildState = buildState;
    }
  }

  const leadsByIdObj = asRecord(stateObj.leadsById);
  for (const [id, rawLead] of Object.entries(leadsByIdObj)) {
    if (!id || !rawLead || typeof rawLead !== "object") continue;
    const lead = rawLead as Partial<Lead>;
    if (isDemoLead({ ...lead, id })) continue;
    if (typeof lead.archived === "boolean") {
      ensure(id).archived = lead.archived;
    }
  }

  if (typeof stateObj.selectedId === "string" && stateObj.selectedId && !isDemoLead({ id: stateObj.selectedId })) {
    ensure(stateObj.selectedId).selected = true;
  }

  return Array.from(byId.values());
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  await ensureAccount(userId);
  const [prefs, rawState, savedLeads, savedRuns] = await Promise.all([
    readPrefsForUser(userId),
    readStateForUser(userId),
    listSavedLeads(userId),
    listSavedRuns(userId),
  ]);

  let state: unknown = rawState;
  if (savedLeads.length === 0 && rawState && typeof rawState === "object") {
    state = normalizeLegacyWorkspaceState(rawState);
  }

  return NextResponse.json({ prefs, state, savedLeads, savedRuns });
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
  if (body.state && typeof body.state === "object" && !Array.isArray(body.state)) {
    const rawStateObj = body.state as Record<string, unknown>;
    const compactState = buildCompactWorkspaceState(rawStateObj);
    const encoded = JSON.stringify(compactState);
    if (new TextEncoder().encode(encoded).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Workspace data is too large" }, { status: 413 });
    }

    const [entitlements, activeDbLeads] = await Promise.all([
      getUserEntitlements(userId),
      countActiveSavedLeads(userId),
    ]);

    const incomingActiveLeads = countNonArchivedLiveLeads(rawStateObj);
    const incomingLiveRuns = countLiveRuns(rawStateObj);

    if (
      incomingActiveLeads > entitlements.limits.maxSavedLeads &&
      incomingActiveLeads > activeDbLeads
    ) {
      return NextResponse.json(
        {
          error: `Saved lead limit reached (${entitlements.limits.maxSavedLeads} on ${entitlements.plan}). Archive older leads or upgrade to save more.`,
          code: "limit_reached",
        },
        { status: 403 },
      );
    }

    if (incomingLiveRuns > entitlements.limits.maxSavedRuns) {
      return NextResponse.json(
        {
          error: `Saved project limit reached (${entitlements.limits.maxSavedRuns} on ${entitlements.plan}). Upgrade to save more projects.`,
          code: "limit_reached",
        },
        { status: 403 },
      );
    }

    await writeStateForUser(userId, compactState);

    const patches = collectSavedLeadPatches(rawStateObj);
    if (patches.length > 0) {
      await syncSavedLeadPatches(userId, patches);
    }
  }
  return NextResponse.json({ ok: true });
}

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { databaseConfigured, deleteSavedLead, ensureAccount, patchSavedLead } from "@/lib/db";
import type { AuditResult, SavedLeadPatch } from "@/lib/types";

const MAX_LEAD_ID_LEN = 160;
const ALLOWED_KEYS = new Set(["archived", "selected", "audit", "rankScore", "outreachState", "buildState"]);

function parseLeadId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_LEAD_ID_LEN) return null;
  return trimmed;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const { id: rawId } = await context.params;
  const leadId = parseLeadId(rawId);
  if (!leadId) return NextResponse.json({ error: "Invalid lead id" }, { status: 400 });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!isPlainObject(parsed)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    body = parsed;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  for (const key of Object.keys(body)) {
    if (!ALLOWED_KEYS.has(key)) {
      return NextResponse.json({ error: `Unsupported field: ${key}` }, { status: 400 });
    }
  }

  const patch: SavedLeadPatch = {};
  if ("archived" in body) {
    if (typeof body.archived !== "boolean") {
      return NextResponse.json({ error: "archived must be a boolean" }, { status: 400 });
    }
    patch.archived = body.archived;
  }
  if ("selected" in body) {
    if (typeof body.selected !== "boolean") {
      return NextResponse.json({ error: "selected must be a boolean" }, { status: 400 });
    }
    patch.selected = body.selected;
  }
  if ("audit" in body) {
    if (body.audit !== null && !isPlainObject(body.audit)) {
      return NextResponse.json({ error: "audit must be an object or null" }, { status: 400 });
    }
    patch.audit = body.audit as AuditResult | null;
  }
  if ("rankScore" in body) {
    if (body.rankScore !== null && (typeof body.rankScore !== "number" || !Number.isFinite(body.rankScore))) {
      return NextResponse.json({ error: "rankScore must be a finite number or null" }, { status: 400 });
    }
    patch.rankScore = body.rankScore;
  }
  if ("outreachState" in body) {
    if (body.outreachState !== null && !isPlainObject(body.outreachState)) {
      return NextResponse.json({ error: "outreachState must be an object or null" }, { status: 400 });
    }
    patch.outreachState = body.outreachState;
  }
  if ("buildState" in body) {
    if (body.buildState !== null && !isPlainObject(body.buildState)) {
      return NextResponse.json({ error: "buildState must be an object or null" }, { status: 400 });
    }
    patch.buildState = body.buildState;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
  }

  await ensureAccount(userId);
  const updated = await patchSavedLead(userId, leadId, patch);
  if (!updated) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }
  return NextResponse.json({ lead: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const { id: rawId } = await context.params;
  const leadId = parseLeadId(rawId);
  if (!leadId) return NextResponse.json({ error: "Invalid lead id" }, { status: 400 });

  await ensureAccount(userId);
  const deleted = await deleteSavedLead(userId, leadId);
  if (!deleted) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true, id: leadId });
}

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";
import { databaseConfigured } from "@/lib/db";
import { getArchetypeById, getDefaultArchetypeForLead } from "@/lib/demoArchetypes";
import { consumeAiCopyQuota } from "@/lib/demos-db";
import { sanitizeCustomCopy, sanitizeLeadSnapshot } from "@/lib/demoTypes";
import { getDefaultStyleForLead, getStyleById } from "@/lib/designStyles";
import { generateCustomSiteWithGemini } from "@/lib/hallmarkPrompt";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const obj = body as Record<string, unknown>;
  const lead = sanitizeLeadSnapshot(obj.lead);
  if (!lead) {
    return NextResponse.json({ error: "Valid lead data is required" }, { status: 400 });
  }

  const style =
    (typeof obj.styleId === "string" ? getStyleById(obj.styleId) : undefined) ??
    getDefaultStyleForLead(lead.id, lead.category);
  const archetype =
    (typeof obj.archetypeId === "string" ? getArchetypeById(obj.archetypeId) : undefined) ??
    getDefaultArchetypeForLead(lead.id);
  const customCopy = sanitizeCustomCopy(obj.customCopy);
  const variantSeed =
    typeof obj.variantSeed === "number" && Number.isFinite(obj.variantSeed)
      ? Math.max(0, Math.min(99, Math.round(obj.variantSeed)))
      : 0;

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error: "GEMINI_API_KEY is not configured. Add it to .env.local (local) or Cloudflare Workers Secrets (live).",
        code: "ai_key_missing",
      },
      { status: 503 },
    );
  }

  const entitlements = await getUserEntitlements(userId);
  const aiLimit = entitlements.limits.aiCopyGenerationsPerMonth;
  let aiUsed = 0;

  if (databaseConfigured()) {
    const quota = await consumeAiCopyQuota(userId, aiLimit);
    if (!quota) {
      return NextResponse.json(
        {
          error: `Monthly AI build limit reached (${aiLimit}/${aiLimit} on ${entitlements.plan} plan). Upgrade for more custom builds.`,
          code: "ai_quota_exceeded",
          aiUsed: aiLimit,
          aiLimit,
          plan: entitlements.plan,
        },
        { status: 403 },
      );
    }
    aiUsed = quota.used;
  }

  const generated = await generateCustomSiteWithGemini({
    lead,
    style,
    archetype,
    customCopy,
    variantSeed,
  });

  if (!generated.ok) {
    return NextResponse.json(
      { error: generated.error, code: "ai_build_failed" },
      { status: generated.status },
    );
  }

  return NextResponse.json({
    html: generated.html,
    macrostructure: generated.macrostructure,
    model: generated.model,
    variantSeed,
    aiUsed,
    aiLimit,
    plan: entitlements.plan,
  });
}

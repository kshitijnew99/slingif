import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";
import { databaseConfigured } from "@/lib/db";
import { getArchetypeById, getDefaultArchetypeForLead } from "@/lib/demoArchetypes";
import { upsertPublishedDemo } from "@/lib/demos-db";
import { publicDemoUrl, sanitizeCustomCopy, sanitizeLeadSnapshot } from "@/lib/demoTypes";
import { getDefaultStyleForLead, getStyleById } from "@/lib/designStyles";
import { validateCustomSiteHtml } from "@/lib/hallmarkPrompt";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  if (!databaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured for hosted demo links.", code: "db_missing" },
      { status: 503 },
    );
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

  const requestedStyle = typeof obj.styleId === "string" ? getStyleById(obj.styleId) : undefined;
  const activeStyle = requestedStyle ?? getDefaultStyleForLead(lead.id, lead.category);

  const requestedArchetype =
    typeof obj.archetypeId === "string" ? getArchetypeById(obj.archetypeId) : undefined;
  const activeArchetype = requestedArchetype ?? getDefaultArchetypeForLead(lead.id);

  const customCopy = sanitizeCustomCopy(obj.customCopy);
  let customHtml: string | null = null;
  if (typeof obj.customHtml === "string" && obj.customHtml.trim()) {
    const checked = validateCustomSiteHtml(obj.customHtml);
    if (!checked.ok) {
      return NextResponse.json({ error: checked.reason }, { status: 400 });
    }
    customHtml = checked.html;
  }

  const entitlements = await getUserEntitlements(userId);
  const maxPublishedDemos = entitlements.limits.maxPublishedDemos;
  const watermarked = entitlements.limits.demoWatermark;

  try {
    const result = await upsertPublishedDemo({
      clerkUserId: userId,
      lead,
      styleId: activeStyle.id,
      archetypeId: activeArchetype.id,
      customCopy,
      customHtml,
      watermarked,
      maxPublishedDemos,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          error: `Published demo limit reached (${result.publishedCount}/${result.maxPublishedDemos} on ${entitlements.plan} plan). Unpublish an older demo or upgrade.`,
          code: result.code,
          publishedCount: result.publishedCount,
          maxPublishedDemos: result.maxPublishedDemos,
          plan: entitlements.plan,
        },
        { status: 403 },
      );
    }

    const url = publicDemoUrl(result.record.slug, req.nextUrl.origin);
    return NextResponse.json({
      slug: result.record.slug,
      url,
      watermarked: result.record.watermarked,
      publishedCount: result.publishedCount,
      maxPublishedDemos,
      updatedExisting: result.updatedExisting,
      plan: entitlements.plan,
    });
  } catch {
    return NextResponse.json({ error: "Could not publish demo right now." }, { status: 500 });
  }
}

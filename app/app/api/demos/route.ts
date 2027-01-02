import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";
import { databaseConfigured } from "@/lib/db";
import { hasAiProviderKey } from "@/lib/demoAiAgent";
import { getAiCopyUsageCount, listPublishedDemosForUser } from "@/lib/demos-db";
import { publicDemoUrl } from "@/lib/demoTypes";

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const entitlements = await getUserEntitlements(userId);
  const origin = req.nextUrl.origin;

  if (!databaseConfigured()) {
    return NextResponse.json({
      demos: [],
      publishedCount: 0,
      maxPublishedDemos: entitlements.limits.maxPublishedDemos,
      aiUsed: 0,
      aiLimit: entitlements.limits.aiCopyGenerationsPerMonth,
      aiEnabled: hasAiProviderKey(),
      demoWatermark: entitlements.limits.demoWatermark,
      plan: entitlements.plan,
      dbConfigured: false,
    });
  }

  try {
    const [records, aiUsed] = await Promise.all([
      listPublishedDemosForUser(userId),
      getAiCopyUsageCount(userId),
    ]);

    const demos = records.map((r) => ({
      slug: r.slug,
      url: publicDemoUrl(r.slug, origin),
      leadId: r.leadId,
      title: r.title,
      niche: r.niche,
      city: r.city,
      styleId: r.styleId,
      archetypeId: r.archetypeId,
      watermarked: r.watermarked,
      viewCount: r.viewCount,
      updatedAt: r.updatedAt,
    }));

    return NextResponse.json({
      demos,
      publishedCount: demos.length,
      maxPublishedDemos: entitlements.limits.maxPublishedDemos,
      aiUsed,
      aiLimit: entitlements.limits.aiCopyGenerationsPerMonth,
      aiEnabled: hasAiProviderKey(),
      demoWatermark: entitlements.limits.demoWatermark,
      plan: entitlements.plan,
      dbConfigured: true,
    });
  } catch {
    return NextResponse.json({ error: "Could not load published demos." }, { status: 500 });
  }
}

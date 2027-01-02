import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";
import { databaseConfigured } from "@/lib/db";
import {
  buildSmartFallbackCopy,
  generateDemoCopyAndLayout,
  hasAiProviderKey,
} from "@/lib/demoAiAgent";
import { consumeAiCopyQuota, getAiCopyUsageCount } from "@/lib/demos-db";
import { sanitizeLeadSnapshot } from "@/lib/demoTypes";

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

  const rawLead =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).lead
      : null;
  const lead = sanitizeLeadSnapshot(rawLead);
  if (!lead) {
    return NextResponse.json({ error: "Valid lead data is required" }, { status: 400 });
  }

  const entitlements = await getUserEntitlements(userId);
  const aiLimit = entitlements.limits.aiCopyGenerationsPerMonth;
  const aiEnabled = hasAiProviderKey();
  const dbReady = databaseConfigured();

  // Only consume monthly AI copy quota when an actual LLM provider key is configured.
  if (aiEnabled && dbReady) {
    const quota = await consumeAiCopyQuota(userId, aiLimit);
    if (!quota) {
      return NextResponse.json(
        {
          error: `Monthly AI copy limit reached (${aiLimit}/${aiLimit} on ${entitlements.plan} plan). Upgrade for more generations.`,
          code: "ai_quota_exceeded",
          aiUsed: aiLimit,
          aiLimit,
          plan: entitlements.plan,
        },
        { status: 403 },
      );
    }

    const result = await generateDemoCopyAndLayout(lead);
    return NextResponse.json({
      ...result,
      aiUsed: quota.used,
      aiLimit,
      aiEnabled: true,
      plan: entitlements.plan,
    });
  }

  const fallback = buildSmartFallbackCopy(lead);
  const aiUsed = dbReady ? await getAiCopyUsageCount(userId).catch(() => 0) : 0;

  return NextResponse.json({
    ...fallback,
    aiUsed,
    aiLimit,
    aiEnabled,
    plan: entitlements.plan,
  });
}

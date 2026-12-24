import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getBillingRecord } from "@/lib/billing-db";
import { createDodoClient, isDodoConfigured } from "@/lib/dodo";
import { getDodoProductId, type BillingInterval, type PaidPlanId } from "@/lib/pricing";

const PLAN_CHANGE_ELIGIBLE_STATUSES = new Set(["active", "trialing", "past_due", "on_hold"]);

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  if (!isDodoConfigured()) {
    return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });
  }

  const body = (await req.json().catch(() => ({}))) as { plan?: string; interval?: string };
  const plan: PaidPlanId | null = body.plan === "pro" || body.plan === "studio" ? body.plan : null;
  const interval: BillingInterval | null = body.interval === "month" || body.interval === "year" ? body.interval : null;
  if (!plan || !interval) {
    return NextResponse.json({ error: "Invalid plan or billing interval" }, { status: 400 });
  }

  const productId = getDodoProductId(plan, interval);
  if (!productId) {
    return NextResponse.json({ error: "Target plan product ID is not configured." }, { status: 503 });
  }

  const record = await getBillingRecord(userId);
  if (!record?.dodoSubscriptionId) {
    return NextResponse.json({ error: "No active subscription to change." }, { status: 404 });
  }
  if (!PLAN_CHANGE_ELIGIBLE_STATUSES.has(record.status)) {
    return NextResponse.json(
      { error: "Your subscription must be active to change plans." },
      { status: 409 },
    );
  }

  try {
    const client = createDodoClient();
    await client.subscriptions.changePlan(record.dodoSubscriptionId, {
      product_id: productId,
      proration_billing_mode: "prorated_immediately",
      quantity: 1,
    });
    // Webhook subscription.plan_changed updates DB entitlements once confirmed.
    return NextResponse.json({ ok: true, pendingWebhook: true, plan, interval });
  } catch (err) {
    console.error("[billing/change-plan] failed", {
      name: err instanceof Error ? err.name : typeof err,
      message: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ error: "Unable to change your plan right now. Please try again." }, { status: 502 });
  }
}

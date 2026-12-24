import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createDodoClient, getRequestOrigin, isDodoConfigured } from "@/lib/dodo";
import { getDodoProductId, type BillingInterval, type PaidPlanId } from "@/lib/pricing";

type CheckoutBody = {
  plan?: string;
  interval?: string;
};

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const plan: PaidPlanId | null = body.plan === "pro" || body.plan === "studio" ? body.plan : null;
  const interval: BillingInterval | null = body.interval === "month" || body.interval === "year" ? body.interval : null;
  if (!plan || !interval) {
    return NextResponse.json({ error: "Invalid plan or billing interval" }, { status: 400 });
  }

  if (!isDodoConfigured()) {
    return NextResponse.json(
      { error: "Payments are not configured yet. Please check back soon.", code: "billing_unconfigured" },
      { status: 503 },
    );
  }

  const productId = getDodoProductId(plan, interval);
  if (!productId) {
    return NextResponse.json(
      { error: "This plan is not configured for checkout yet.", code: "product_unconfigured" },
      { status: 503 },
    );
  }

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses[0]?.emailAddress;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || email || "Slingif User";
  if (!email) {
    return NextResponse.json({ error: "Your account must have a verified email address to subscribe." }, { status: 400 });
  }

  const origin = getRequestOrigin(req);
  try {
    const client = createDodoClient();
    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: { email, name },
      return_url: `${origin}/app/settings/billing?checkout=return&plan=${plan}&interval=${interval}`,
      cancel_url: `${origin}/app/settings/billing?checkout=cancelled`,
      feature_flags: { allow_discount_code: false },
      metadata: {
        userId,
        workspaceId: userId,
        plan,
        interval,
      },
    });
    if (!session.checkout_url) {
      return NextResponse.json({ error: "Checkout session did not return a URL." }, { status: 502 });
    }
    // Entitlement is NEVER granted here — only verified webhooks upgrade the plan.
    return NextResponse.json({
      checkoutUrl: session.checkout_url,
      sessionId: session.session_id,
    });
  } catch (err) {
    console.error("[billing/checkout] failed", {
      name: err instanceof Error ? err.name : typeof err,
      message: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ error: "Unable to start checkout right now. Please try again." }, { status: 502 });
  }
}

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getBillingRecord, upsertBillingRecord } from "@/lib/billing-db";
import { createDodoClient, isDodoConfigured } from "@/lib/dodo";

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  if (!isDodoConfigured()) {
    return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });
  }

  const record = await getBillingRecord(userId);
  if (!record?.dodoSubscriptionId) {
    return NextResponse.json({ error: "No active subscription found." }, { status: 404 });
  }

  try {
    const client = createDodoClient();
    const updated = await client.subscriptions.update(record.dodoSubscriptionId, {
      cancel_at_next_billing_date: true,
    });
    await upsertBillingRecord({
      ...record,
      cancelAtPeriodEnd: true,
      currentPeriodEnd: updated.next_billing_date ?? record.currentPeriodEnd,
    });
    return NextResponse.json({
      ok: true,
      cancelAtPeriodEnd: true,
      currentPeriodEnd: updated.next_billing_date ?? record.currentPeriodEnd,
    });
  } catch (err) {
    console.error("[billing/cancel] failed", {
      name: err instanceof Error ? err.name : typeof err,
      message: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ error: "Unable to cancel your subscription right now. Please try again." }, { status: 502 });
  }
}

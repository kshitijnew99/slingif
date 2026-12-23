import { NextResponse } from "next/server";
import { databaseConfigured } from "@/lib/db";
import {
  claimWebhookEvent,
  getBillingRecord,
  getBillingRecordByCustomerId,
  getBillingRecordBySubscriptionId,
  upsertBillingRecord,
} from "@/lib/billing-db";
import { processDodoWebhookEvent, type DodoEventEnvelope } from "@/lib/billing-webhook-handler";
import { verifyDodoWebhookSignature } from "@/lib/dodo";

export async function POST(req: Request) {
  const rawBody = await req.text();
  if (!rawBody) {
    return NextResponse.json({ error: "Empty webhook body" }, { status: 400 });
  }

  let verified: { eventId: string; payload: DodoEventEnvelope };
  try {
    verified = verifyDodoWebhookSignature<DodoEventEnvelope>(rawBody, req.headers);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }

  const result = await processDodoWebhookEvent(verified.eventId, verified.payload, {
    claimEvent: claimWebhookEvent,
    getByUserId: getBillingRecord,
    getBySubscriptionId: getBillingRecordBySubscriptionId,
    getByCustomerId: getBillingRecordByCustomerId,
    upsert: upsertBillingRecord,
  });

  return NextResponse.json({
    received: true,
    duplicate: result.duplicate,
    handled: result.handled,
    eventType: result.eventType,
  });
}

import { NextResponse } from "next/server";
import { databaseConfigured } from "@/lib/db";
import {
  claimWebhookEvent,
  getBillingRecord,
  getBillingRecordByCustomerId,
  getBillingRecordBySubscriptionId,
  unclaimWebhookEvent,
  upsertBillingRecord,
} from "@/lib/billing-db";
import { processDodoWebhookEvent, type DodoEventEnvelope } from "@/lib/billing-webhook-handler";
import { verifyDodoWebhookSignature } from "@/lib/dodo";

const MAX_WEBHOOK_BYTES = 262_144;

export async function POST(req: Request) {
  const contentLength = req.headers.get("content-length");
  if (contentLength !== null) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_WEBHOOK_BYTES) {
      return NextResponse.json({ error: "Webhook payload too large" }, { status: 413 });
    }
  }

  const rawBody = await req.text();
  if (!rawBody) {
    return NextResponse.json({ error: "Empty webhook body" }, { status: 400 });
  }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_WEBHOOK_BYTES) {
    return NextResponse.json({ error: "Webhook payload too large" }, { status: 413 });
  }

  let verified: { eventId: string; payload: DodoEventEnvelope };
  try {
    verified = verifyDodoWebhookSignature<DodoEventEnvelope>(rawBody, req.headers);
  } catch {
    console.warn(
      JSON.stringify({
        event: "dodo_webhook",
        stage: "signature_rejected",
        signatureVerified: false,
        reason: "invalid_signature",
      }),
    );
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const eventType = String(verified.payload.type ?? "unknown");
  console.info(
    JSON.stringify({
      event: "dodo_webhook",
      stage: "received",
      eventId: verified.eventId,
      eventType,
      signatureVerified: true,
    }),
  );

  if (!databaseConfigured()) {
    console.error(
      JSON.stringify({
        event: "dodo_webhook",
        outcome: "error",
        eventId: verified.eventId,
        eventType,
        reason: "database_not_configured",
      }),
    );
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }

  const result = await processDodoWebhookEvent(verified.eventId, verified.payload, {
    claimEvent: claimWebhookEvent,
    unclaimEvent: unclaimWebhookEvent,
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
    ...(result.reason ? { reason: result.reason } : {}),
  });
}

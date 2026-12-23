import type { BillingRecord, BillingStatus } from "./entitlements";
import { resolvePlanFromProductId, type BillingInterval, type PlanId } from "./pricing";

export type BillingStoreAdapter = {
  claimEvent: (eventId: string, eventType: string) => Promise<boolean>;
  getByUserId: (userId: string) => Promise<BillingRecord | null>;
  getBySubscriptionId: (subId: string) => Promise<BillingRecord | null>;
  getByCustomerId: (customerId: string) => Promise<BillingRecord | null>;
  upsert: (record: BillingRecord) => Promise<BillingRecord>;
};

export type DodoEventEnvelope = {
  type?: string;
  timestamp?: string;
  data?: Record<string, unknown>;
};

export type WebhookProcessResult = {
  duplicate: boolean;
  handled: boolean;
  eventType: string;
  updatedUserId?: string;
  status?: BillingStatus;
  plan?: PlanId;
};

function readString(obj: Record<string, unknown> | undefined, key: string): string | null {
  if (!obj) return null;
  const v = obj[key];
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

function readMeta(data: Record<string, unknown>): Record<string, unknown> | undefined {
  const m = data.metadata;
  return m && typeof m === "object" ? (m as Record<string, unknown>) : undefined;
}

function extractCustomerId(data: Record<string, unknown>): string | null {
  const direct = readString(data, "customer_id");
  if (direct) return direct;
  const customer = data.customer;
  if (customer && typeof customer === "object") {
    return readString(customer as Record<string, unknown>, "customer_id");
  }
  return null;
}

function extractPlanAndInterval(
  data: Record<string, unknown>,
  existing: BillingRecord | null,
): { plan: PlanId; interval: BillingInterval | null } {
  const meta = readMeta(data);
  const productId = readString(data, "product_id");
  const fromProduct = resolvePlanFromProductId(productId);
  if (fromProduct) return fromProduct;

  const metaPlan = readString(meta, "plan");
  const metaInterval = readString(meta, "interval");
  if (metaPlan === "pro" || metaPlan === "studio") {
    const interval: BillingInterval | null =
      metaInterval === "year" ? "year" : metaInterval === "month" ? "month" : existing?.billingInterval ?? "month";
    return { plan: metaPlan, interval };
  }

  const freq = readString(data, "payment_frequency_interval") ?? readString(data, "subscription_period_interval");
  const interval: BillingInterval | null =
    freq?.toLowerCase() === "year" ? "year" : freq?.toLowerCase() === "month" ? "month" : existing?.billingInterval ?? null;
  return { plan: existing?.plan ?? "free", interval };
}

async function resolveExistingRecord(data: Record<string, unknown>, store: BillingStoreAdapter): Promise<{ userId: string | null; existing: BillingRecord | null }> {
  const meta = readMeta(data);
  const metaUserId = readString(meta, "userId") ?? readString(meta, "user_id");
  if (metaUserId) {
    return { userId: metaUserId, existing: await store.getByUserId(metaUserId) };
  }
  const subId = readString(data, "subscription_id");
  if (subId) {
    const bySub = await store.getBySubscriptionId(subId);
    if (bySub) return { userId: bySub.clerkUserId, existing: bySub };
  }
  const customerId = extractCustomerId(data);
  if (customerId) {
    const byCus = await store.getByCustomerId(customerId);
    if (byCus) return { userId: byCus.clerkUserId, existing: byCus };
  }
  return { userId: null, existing: null };
}

/**
 * Idempotent processor for Dodo Payments webhook events.
 * Uses official event names from dodopayments@2.68.0 WebhookEventType.
 */
export async function processDodoWebhookEvent(
  eventId: string,
  event: DodoEventEnvelope,
  store: BillingStoreAdapter,
): Promise<WebhookProcessResult> {
  const eventType = String(event.type ?? "unknown");
  const claimed = await store.claimEvent(eventId, eventType);
  if (!claimed) {
    return { duplicate: true, handled: false, eventType };
  }

  const data = event.data ?? {};
  const eventAt = typeof event.timestamp === "string" ? event.timestamp : new Date().toISOString();
  const { userId, existing } = await resolveExistingRecord(data, store);
  if (!userId) {
    return { duplicate: false, handled: false, eventType };
  }

  const meta = readMeta(data);
  const workspaceId = readString(meta, "workspaceId") ?? existing?.workspaceId ?? userId;
  const customerId = extractCustomerId(data) ?? existing?.dodoCustomerId ?? null;
  const subId = readString(data, "subscription_id") ?? existing?.dodoSubscriptionId ?? null;
  const nextBillingDate = readString(data, "next_billing_date") ?? existing?.currentPeriodEnd ?? null;
  const pastDueEndsAt = readString(data, "past_due_ends_at");
  const invoiceUrl = readString(data, "invoice_url") ?? existing?.lastInvoiceUrl ?? null;
  const cancelAtPeriodEnd =
    typeof data.cancel_at_next_billing_date === "boolean"
      ? data.cancel_at_next_billing_date
      : existing?.cancelAtPeriodEnd ?? false;
  const { plan, interval } = extractPlanAndInterval(data, existing);

  const base: BillingRecord = {
    clerkUserId: userId,
    workspaceId,
    dodoCustomerId: customerId,
    dodoSubscriptionId: subId,
    plan,
    billingInterval: interval,
    status: existing?.status ?? "free",
    currentPeriodEnd: nextBillingDate,
    pastDueEndsAt: existing?.pastDueEndsAt ?? null,
    cancelAtPeriodEnd,
    lastEventId: eventId,
    lastEventAt: eventAt,
    lastInvoiceUrl: invoiceUrl,
  };

  let next: BillingRecord | null = null;

  switch (eventType) {
    case "subscription.active":
    case "subscription.renewed":
    case "subscription.unpaused":
    case "subscription.plan_changed":
    case "dunning.recovered":
      next = {
        ...base,
        status: "active",
        pastDueEndsAt: null,
      };
      break;

    case "subscription.updated": {
      const incomingStatus = readString(data, "status") as BillingStatus | null;
      const hadPaidAccess =
        existing !== null &&
        (existing.status === "active" ||
          existing.status === "trialing" ||
          existing.status === "past_due" ||
          existing.status === "on_hold");
      const sameSub = !subId || !existing?.dodoSubscriptionId || existing.dodoSubscriptionId === subId;
      if ((incomingStatus === "past_due" || incomingStatus === "on_hold") && (!hadPaidAccess || !sameSub)) {
        if (hadPaidAccess && !sameSub) {
          return { duplicate: false, handled: false, eventType };
        }
        next = {
          ...base,
          plan: "free",
          status: "failed",
          pastDueEndsAt: null,
          cancelAtPeriodEnd: false,
        };
        break;
      }
      next = {
        ...base,
        status: incomingStatus ?? base.status,
        pastDueEndsAt: pastDueEndsAt ?? (incomingStatus === "active" ? null : base.pastDueEndsAt),
      };
      break;
    }

    case "payment.succeeded":
      next = {
        ...base,
        status: existing?.status === "cancelled" ? "cancelled" : "active",
        pastDueEndsAt: null,
      };
      break;

    case "payment.failed":
    case "subscription.past_due":
    case "subscription.on_hold":
    case "dunning.started": {
      const hadPaidAccess =
        existing !== null &&
        (existing.status === "active" ||
          existing.status === "trialing" ||
          existing.status === "past_due" ||
          existing.status === "on_hold");
      const sameSub = !subId || !existing?.dodoSubscriptionId || existing.dodoSubscriptionId === subId;
      if (!hadPaidAccess || !sameSub) {
        if (hadPaidAccess && !sameSub) {
          // A separate failed checkout attempt must not downgrade an existing active subscription.
          return { duplicate: false, handled: false, eventType };
        }
        next = {
          ...base,
          plan: "free",
          status: "failed",
          pastDueEndsAt: null,
          cancelAtPeriodEnd: false,
        };
        break;
      }
      next = {
        ...base,
        status: eventType === "subscription.on_hold" ? "on_hold" : "past_due",
        pastDueEndsAt: pastDueEndsAt ?? existing?.pastDueEndsAt ?? new Date(Date.parse(eventAt) + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
      break;
    }

    case "subscription.failed": {
      const hadOtherActive =
        existing !== null &&
        (existing.status === "active" || existing.status === "trialing") &&
        Boolean(subId && existing.dodoSubscriptionId && existing.dodoSubscriptionId !== subId);
      if (hadOtherActive) {
        return { duplicate: false, handled: false, eventType };
      }
      next = {
        ...base,
        plan: "free",
        status: "failed",
        pastDueEndsAt: null,
        cancelAtPeriodEnd: false,
      };
      break;
    }

    case "subscription.cancelled":
      next = {
        ...base,
        status: "cancelled",
        cancelAtPeriodEnd: true,
        pastDueEndsAt: null,
      };
      break;

    case "subscription.expired":
    case "subscription.paused":
      next = {
        ...base,
        status: eventType === "subscription.expired" ? "expired" : "paused",
        cancelAtPeriodEnd: eventType === "subscription.expired" ? false : base.cancelAtPeriodEnd,
        pastDueEndsAt: null,
      };
      break;

    case "refund.succeeded":
      next = {
        ...base,
        status: "refunded",
        cancelAtPeriodEnd: false,
        pastDueEndsAt: null,
      };
      break;

    case "dispute.opened":
    case "dispute.accepted":
    case "dispute.lost":
    case "dispute.expired":
      next = {
        ...base,
        status: eventType === "dispute.opened" ? "disputed" : "refunded",
        pastDueEndsAt: null,
      };
      break;

    case "dispute.won":
    case "dispute.cancelled":
      next = {
        ...base,
        status: "active",
        pastDueEndsAt: null,
      };
      break;

    default:
      return { duplicate: false, handled: false, eventType };
  }

  await store.upsert(next);
  return {
    duplicate: false,
    handled: true,
    eventType,
    updatedUserId: next.clerkUserId,
    status: next.status,
    plan: next.plan,
  };
}

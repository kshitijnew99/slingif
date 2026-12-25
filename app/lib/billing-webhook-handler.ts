import type { BillingRecord, BillingStatus } from "./entitlements";
import { resolvePlanFromProductId, type BillingInterval, type PlanId } from "./pricing";

export type BillingStoreAdapter = {
  claimEvent: (eventId: string, eventType: string) => Promise<boolean>;
  unclaimEvent: (eventId: string) => Promise<void>;
  getByUserId: (userId: string) => Promise<BillingRecord | null>;
  getBySubscriptionId: (subId: string) => Promise<BillingRecord | null>;
  getByCustomerId: (customerId: string) => Promise<BillingRecord | null>;
  upsert: (record: BillingRecord) => Promise<BillingRecord>;
};

const VALID_BILLING_STATUSES = new Set<BillingStatus>([
  "free",
  "pending",
  "active",
  "trialing",
  "past_due",
  "on_hold",
  "paused",
  "cancelled",
  "failed",
  "expired",
  "refunded",
  "disputed",
]);

function safeHttpsUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).protocol === "https:" ? raw : null;
  } catch {
    return null;
  }
}

export type DodoEventEnvelope = {
  type?: string;
  timestamp?: string;
  data?: Record<string, unknown>;
};

const REPLACEABLE_STATUSES = new Set<BillingStatus>([
  "free",
  "pending",
  "failed",
  "expired",
  "refunded",
]);

const ACTIVATING_EVENTS = new Set([
  "subscription.active",
  "subscription.renewed",
  "payment.succeeded",
]);

const REPLACEABLE_CHECKOUT_EVENTS = new Set([
  ...ACTIVATING_EVENTS,
  "subscription.updated",
  "subscription.plan_changed",
]);

const FAILURE_EVENTS = new Set(["subscription.failed", "payment.failed"]);

function canReplaceSubscription(existing: BillingRecord, eventType: string): boolean {
  if (existing.status === "cancelled") {
    return ACTIVATING_EVENTS.has(eventType);
  }
  if (!REPLACEABLE_STATUSES.has(existing.status)) {
    return false;
  }
  if (REPLACEABLE_CHECKOUT_EVENTS.has(eventType)) {
    return true;
  }
  return (
    FAILURE_EVENTS.has(eventType) &&
    (existing.status === "free" || existing.status === "pending" || existing.status === "failed")
  );
}

export type WebhookOutcome =
  | "updated"
  | "duplicate"
  | "ignored"
  | "subscription_mismatch"
  | "unresolved_user"
  | "stale"
  | "error";

export type WebhookProcessResult = {
  duplicate: boolean;
  handled: boolean;
  eventType: string;
  outcome?: WebhookOutcome;
  reason?: string;
  updatedUserId?: string;
  status?: BillingStatus;
  plan?: PlanId;
};

type WebhookLogFields = {
  outcome: WebhookOutcome;
  eventId: string;
  eventType: string;
  userId?: string | null;
  subId?: string | null;
  fromPlan?: PlanId | null;
  fromStatus?: BillingStatus | null;
  toPlan?: PlanId | null;
  toStatus?: BillingStatus | null;
  reason?: string;
};

function logWebhook(level: "info" | "warn" | "error", fields: WebhookLogFields): void {
  const payload = JSON.stringify({ event: "dodo_webhook", ...fields });
  if (level === "error") console.error(payload);
  else if (level === "warn") console.warn(payload);
  else console.info(payload);
}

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
  const productId = readString(data, "product_id");
  const fromProduct = resolvePlanFromProductId(productId);
  if (fromProduct) return fromProduct;
  // Fail closed when product_id is present but unrecognized (never trust metadata.plan).
  if (productId) {
    return { plan: "free", interval: null };
  }

  const freq = readString(data, "payment_frequency_interval") ?? readString(data, "subscription_period_interval");
  const interval: BillingInterval | null =
    freq?.toLowerCase() === "year" ? "year" : freq?.toLowerCase() === "month" ? "month" : existing?.billingInterval ?? null;
  return { plan: existing?.plan ?? "free", interval };
}

async function resolveExistingRecord(
  data: Record<string, unknown>,
  eventType: string,
  store: BillingStoreAdapter,
): Promise<{
  userId: string | null;
  existing: BillingRecord | null;
  subscriptionMismatch?: boolean;
  mismatchUserId?: string | null;
  mismatchSubId?: string | null;
  mismatchExisting?: BillingRecord | null;
}> {
  const meta = readMeta(data);
  const subId = readString(data, "subscription_id");
  const metaUserId = readString(meta, "userId") ?? readString(meta, "user_id");
  if (metaUserId) {
    const existing = await store.getByUserId(metaUserId);
    if (
      existing?.dodoSubscriptionId &&
      subId &&
      existing.dodoSubscriptionId !== subId &&
      !canReplaceSubscription(existing, eventType)
    ) {
      return {
        userId: null,
        existing: null,
        subscriptionMismatch: true,
        mismatchUserId: metaUserId,
        mismatchSubId: subId,
        mismatchExisting: existing,
      };
    }
    return { userId: metaUserId, existing };
  }
  if (subId) {
    const bySub = await store.getBySubscriptionId(subId);
    if (bySub) return { userId: bySub.clerkUserId, existing: bySub };
  }
  const customerId = extractCustomerId(data);
  if (customerId) {
    const byCus = await store.getByCustomerId(customerId);
    if (byCus) {
      if (
        byCus.dodoSubscriptionId &&
        subId &&
        byCus.dodoSubscriptionId !== subId &&
        !canReplaceSubscription(byCus, eventType)
      ) {
        return {
          userId: null,
          existing: null,
          subscriptionMismatch: true,
          mismatchUserId: byCus.clerkUserId,
          mismatchSubId: subId,
          mismatchExisting: byCus,
        };
      }
      return { userId: byCus.clerkUserId, existing: byCus };
    }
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
    logWebhook("info", {
      outcome: "duplicate",
      eventId,
      eventType,
      reason: "duplicate",
    });
    return { duplicate: true, handled: false, eventType, outcome: "duplicate", reason: "duplicate" };
  }

  try {
    const data = event.data ?? {};
    const parsedEventAt = typeof event.timestamp === "string" ? Date.parse(event.timestamp) : NaN;
    const eventAt = Number.isFinite(parsedEventAt) ? new Date(parsedEventAt).toISOString() : new Date().toISOString();
    const { userId, existing, subscriptionMismatch, mismatchUserId, mismatchSubId, mismatchExisting } =
      await resolveExistingRecord(data, eventType, store);
    if (!userId) {
      if (subscriptionMismatch) {
        logWebhook("warn", {
          outcome: "subscription_mismatch",
          eventId,
          eventType,
          userId: mismatchUserId ?? null,
          subId: mismatchSubId ?? null,
          fromPlan: mismatchExisting?.plan ?? null,
          fromStatus: mismatchExisting?.status ?? null,
          reason: "subscription_mismatch",
        });
        return {
          duplicate: false,
          handled: false,
          eventType,
          outcome: "subscription_mismatch",
          reason: "subscription_mismatch",
        };
      }
      if (eventType.startsWith("subscription.") || eventType.startsWith("payment.")) {
        await store.unclaimEvent(eventId).catch(() => {});
      }
      logWebhook("warn", {
        outcome: "unresolved_user",
        eventId,
        eventType,
        subId: readString(data, "subscription_id"),
        reason: "unresolved_user",
      });
      return {
        duplicate: false,
        handled: false,
        eventType,
        outcome: "unresolved_user",
        reason: "unresolved_user",
      };
    }

    const incomingSubId = readString(data, "subscription_id");
    const eventAtMs = Date.parse(eventAt);
    const existingEventAtMs = existing?.lastEventAt ? Date.parse(existing.lastEventAt) : null;
    if (
      existingEventAtMs !== null &&
      Number.isFinite(existingEventAtMs) &&
      (!Number.isFinite(eventAtMs) || eventAtMs < existingEventAtMs)
    ) {
      logWebhook("info", {
        outcome: "stale",
        eventId,
        eventType,
        userId,
        subId: incomingSubId ?? existing?.dodoSubscriptionId ?? null,
        fromPlan: existing?.plan ?? null,
        fromStatus: existing?.status ?? null,
        reason: "stale_event",
      });
      return { duplicate: false, handled: false, eventType, outcome: "stale", reason: "stale_event" };
    }

    const replacingSubscription = Boolean(
      existing?.dodoSubscriptionId && incomingSubId && existing.dodoSubscriptionId !== incomingSubId,
    );
    const meta = readMeta(data);
    const workspaceId = readString(meta, "workspaceId") ?? existing?.workspaceId ?? userId;
    const customerId = extractCustomerId(data) ?? existing?.dodoCustomerId ?? null;
    const subId = incomingSubId ?? existing?.dodoSubscriptionId ?? null;
    const nextBillingDate =
      readString(data, "next_billing_date") ?? (replacingSubscription ? null : existing?.currentPeriodEnd ?? null);
    const pastDueEndsAt = readString(data, "past_due_ends_at");
    const invoiceUrl =
      safeHttpsUrl(readString(data, "invoice_url")) ??
      (replacingSubscription ? null : safeHttpsUrl(existing?.lastInvoiceUrl));
    const cancelAtPeriodEnd =
      typeof data.cancel_at_next_billing_date === "boolean"
        ? data.cancel_at_next_billing_date
        : replacingSubscription
          ? false
          : existing?.cancelAtPeriodEnd ?? false;
    const { plan, interval } = extractPlanAndInterval(data, replacingSubscription ? null : existing);

    const base: BillingRecord = {
      clerkUserId: userId,
      workspaceId,
      dodoCustomerId: customerId,
      dodoSubscriptionId: subId,
      plan,
      billingInterval: interval,
      status: replacingSubscription ? "free" : existing?.status ?? "free",
      currentPeriodEnd: nextBillingDate,
      pastDueEndsAt: replacingSubscription ? null : existing?.pastDueEndsAt ?? null,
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
          cancelAtPeriodEnd:
            replacingSubscription || eventType === "subscription.active" || eventType === "subscription.renewed"
              ? typeof data.cancel_at_next_billing_date === "boolean"
                ? data.cancel_at_next_billing_date
                : false
              : base.cancelAtPeriodEnd,
        };
        break;

      case "subscription.updated": {
        const sameSub = !subId || !existing?.dodoSubscriptionId || existing.dodoSubscriptionId === subId;
        if (!sameSub && !(existing && canReplaceSubscription(existing, eventType))) {
          logWebhook("warn", {
            outcome: "subscription_mismatch",
            eventId,
            eventType,
            userId,
            subId,
            fromPlan: existing?.plan ?? null,
            fromStatus: existing?.status ?? null,
            reason: "subscription_mismatch",
          });
          return {
            duplicate: false,
            handled: false,
            eventType,
            outcome: "subscription_mismatch",
            reason: "subscription_mismatch",
          };
        }
        const rawStatus = readString(data, "status");
        const incomingStatus: BillingStatus | null =
          rawStatus && VALID_BILLING_STATUSES.has(rawStatus as BillingStatus) ? (rawStatus as BillingStatus) : null;
        if (rawStatus && !incomingStatus) {
          logWebhook("warn", {
            outcome: "ignored",
            eventId,
            eventType,
            userId,
            subId,
            fromPlan: existing?.plan ?? null,
            fromStatus: existing?.status ?? null,
            reason: "invalid_status",
          });
          return { duplicate: false, handled: false, eventType, outcome: "ignored", reason: "invalid_status" };
        }
        const hadPaidAccess =
          !replacingSubscription &&
          existing !== null &&
          (existing.status === "active" ||
            existing.status === "trialing" ||
            existing.status === "past_due" ||
            existing.status === "on_hold");
        if ((incomingStatus === "past_due" || incomingStatus === "on_hold") && !hadPaidAccess) {
          next = {
            ...base,
            plan: "free",
            status: "failed",
            pastDueEndsAt: null,
            cancelAtPeriodEnd: false,
          };
          break;
        }
        if (replacingSubscription && incomingStatus === "active" && !nextBillingDate) {
          // Wait for subscription.active to establish currentPeriodEnd before advancing lastEventAt.
          await store.unclaimEvent(eventId).catch(() => {});
          logWebhook("warn", {
            outcome: "ignored",
            eventId,
            eventType,
            userId,
            subId,
            fromPlan: existing?.plan ?? null,
            fromStatus: existing?.status ?? null,
            reason: "missing_period_for_new_subscription",
          });
          return {
            duplicate: false,
            handled: false,
            eventType,
            outcome: "ignored",
            reason: "missing_period_for_new_subscription",
          };
        }
        next = {
          ...base,
          status: incomingStatus ?? base.status,
          pastDueEndsAt: pastDueEndsAt ?? (incomingStatus === "active" ? null : base.pastDueEndsAt),
        };
        break;
      }

      case "payment.succeeded": {
        if (replacingSubscription) {
          const fromProduct = resolvePlanFromProductId(readString(data, "product_id"));
          if (!fromProduct || !nextBillingDate) {
            // Wait for subscription.active to establish trusted plan & period for the new subscription.
            const reason = !fromProduct
              ? "missing_product_for_new_subscription"
              : "missing_period_for_new_subscription";
            await store.unclaimEvent(eventId).catch(() => {});
            logWebhook("warn", {
              outcome: "ignored",
              eventId,
              eventType,
              userId,
              subId,
              fromPlan: existing?.plan ?? null,
              fromStatus: existing?.status ?? null,
              reason,
            });
            return {
              duplicate: false,
              handled: false,
              eventType,
              outcome: "ignored",
              reason,
            };
          }
          next = {
            ...base,
            plan: fromProduct.plan,
            billingInterval: fromProduct.interval,
            status: "active",
            pastDueEndsAt: null,
            cancelAtPeriodEnd: false,
          };
          break;
        }
        const preserveStatus =
          existing?.status === "cancelled" ||
          existing?.status === "disputed" ||
          existing?.status === "refunded" ||
          existing?.status === "expired";
        next = {
          ...base,
          status: preserveStatus && existing ? existing.status : "active",
          pastDueEndsAt: null,
        };
        break;
      }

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
            logWebhook("warn", {
              outcome: "subscription_mismatch",
              eventId,
              eventType,
              userId,
              subId,
              fromPlan: existing?.plan ?? null,
              fromStatus: existing?.status ?? null,
              reason: "subscription_mismatch",
            });
            return {
              duplicate: false,
              handled: false,
              eventType,
              outcome: "subscription_mismatch",
              reason: "subscription_mismatch",
            };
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
          logWebhook("warn", {
            outcome: "subscription_mismatch",
            eventId,
            eventType,
            userId,
            subId,
            fromPlan: existing?.plan ?? null,
            fromStatus: existing?.status ?? null,
            reason: "subscription_mismatch",
          });
          return {
            duplicate: false,
            handled: false,
            eventType,
            outcome: "subscription_mismatch",
            reason: "subscription_mismatch",
          };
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
        logWebhook("info", {
          outcome: "ignored",
          eventId,
          eventType,
          userId,
          subId,
          fromPlan: existing?.plan ?? null,
          fromStatus: existing?.status ?? null,
          reason: "unhandled_event_type",
        });
        return { duplicate: false, handled: false, eventType, outcome: "ignored", reason: "unhandled_event_type" };
    }

    await store.upsert(next);
    logWebhook("info", {
      outcome: "updated",
      eventId,
      eventType,
      userId: next.clerkUserId,
      subId: next.dodoSubscriptionId,
      fromPlan: existing?.plan ?? null,
      fromStatus: existing?.status ?? null,
      toPlan: next.plan,
      toStatus: next.status,
    });
    return {
      duplicate: false,
      handled: true,
      eventType,
      outcome: "updated",
      updatedUserId: next.clerkUserId,
      status: next.status,
      plan: next.plan,
    };
  } catch (err) {
    await store.unclaimEvent(eventId).catch(() => {});
    logWebhook("error", {
      outcome: "error",
      eventId,
      eventType,
      reason: err instanceof Error ? err.name : "unknown_error",
    });
    throw err;
  }
}

import { PLAN_BY_ID, type BillingInterval, type PlanId, type PlanLimits } from "./pricing";

export type BillingStatus =
  | "free"
  | "pending"
  | "active"
  | "trialing"
  | "past_due"
  | "on_hold"
  | "paused"
  | "cancelled"
  | "failed"
  | "expired"
  | "refunded"
  | "disputed";

export type BillingRecord = {
  clerkUserId: string;
  workspaceId: string;
  dodoCustomerId: string | null;
  dodoSubscriptionId: string | null;
  plan: PlanId;
  billingInterval: BillingInterval | null;
  status: BillingStatus;
  currentPeriodEnd: string | null;
  pastDueEndsAt: string | null;
  cancelAtPeriodEnd: boolean;
  lastEventId: string | null;
  lastEventAt: string | null;
  lastInvoiceUrl: string | null;
};

export type Entitlements = {
  plan: PlanId;
  subscribedPlan: PlanId;
  billingInterval: BillingInterval | null;
  status: BillingStatus;
  isPro: boolean;
  isStudio: boolean;
  inGracePeriod: boolean;
  billingWarning: string | null;
  currentPeriodEnd: string | null;
  pastDueEndsAt: string | null;
  cancelAtPeriodEnd: boolean;
  hasPortalAccess: boolean;
  limits: PlanLimits;
};

const DEFAULT_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

function parseTime(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

export function computeEntitlements(record: BillingRecord | null, nowMs: number = Date.now()): Entitlements {
  const freeLimits = PLAN_BY_ID.free.limits;
  if (!record || record.plan === "free" || record.status === "free") {
    return {
      plan: "free",
      subscribedPlan: "free",
      billingInterval: null,
      status: "free",
      isPro: false,
      isStudio: false,
      inGracePeriod: false,
      billingWarning: null,
      currentPeriodEnd: null,
      pastDueEndsAt: null,
      cancelAtPeriodEnd: false,
      hasPortalAccess: Boolean(record?.dodoCustomerId),
      limits: freeLimits,
    };
  }

  const periodEndMs = parseTime(record.currentPeriodEnd);
  const pastDueEndMs = parseTime(record.pastDueEndsAt);
  const lastEventMs = parseTime(record.lastEventAt);

  const periodStillValid = periodEndMs !== null && periodEndMs > nowMs;
  const graceDeadlineMs = pastDueEndMs ?? (periodEndMs !== null ? periodEndMs + DEFAULT_GRACE_MS : (lastEventMs ?? nowMs) + DEFAULT_GRACE_MS);
  const withinGrace = graceDeadlineMs > nowMs;

  let effectivePlan: PlanId = "free";
  let inGracePeriod = false;
  let billingWarning: string | null = null;

  if (record.status === "active" || record.status === "trialing") {
    if (periodStillValid) effectivePlan = record.plan;
  } else if (record.status === "cancelled") {
    // Cancellation keeps paid access until the end of the current paid period.
    if (periodEndMs !== null && periodEndMs > nowMs) effectivePlan = record.plan;
  } else if (record.status === "past_due" || record.status === "on_hold") {
    if (withinGrace) {
      effectivePlan = record.plan;
      inGracePeriod = true;
      billingWarning = "Your latest subscription payment failed. Update your payment method to keep uninterrupted access.";
    } else {
      billingWarning = "Your subscription is on hold after a failed payment. Update your payment method to restore access.";
    }
  } else if (record.status === "disputed") {
    billingWarning = "A payment dispute is under review on this subscription. Contact support if you need help.";
  }

  const isStudio = effectivePlan === "studio";
  const isPro = effectivePlan === "pro" || isStudio;

  return {
    plan: effectivePlan,
    subscribedPlan: record.plan,
    billingInterval: record.billingInterval,
    status: record.status,
    isPro,
    isStudio,
    inGracePeriod,
    billingWarning,
    currentPeriodEnd: record.currentPeriodEnd,
    pastDueEndsAt: record.pastDueEndsAt,
    cancelAtPeriodEnd: record.cancelAtPeriodEnd,
    hasPortalAccess: Boolean(record.dodoCustomerId),
    limits: PLAN_BY_ID[effectivePlan].limits,
  };
}

"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHead } from "@/components/dashboard/PageHead";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { AnimatedNumber, CapacityBar, SuccessCheck, TextStateSwap } from "@/components/dashboard/motion";
import { BillingSkeleton } from "@/components/dashboard/skeletons";
import type { Entitlements } from "@/lib/entitlements";
import {
  ANNUAL_BADGE,
  PLAN_BY_ID,
  PLANS,
  type BillingInterval,
  type CheckoutAvailability,
  type PaidPlanId,
} from "@/lib/pricing";

const POLL_INTERVAL_MS = 2500;
const MAX_POLL_ATTEMPTS = 12;

type StatusResponse = {
  entitlements: Entitlements;
  usage: { monthlyRuns: number; maxMonthlyRuns: number };
  lastInvoiceUrl: string | null;
  checkoutAvailability: CheckoutAvailability;
};

function isSafeHttpsUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(ms));
}

function BillingSettingsInner() {
  const params = useSearchParams();
  const pipe = usePipeline();
  const checkoutState = params.get("checkout");
  const checkoutStatus = params.get("status");
  const rawPlan = params.get("plan");
  const expectedPlan: PaidPlanId | null = rawPlan === "pro" || rawPlan === "studio" ? rawPlan : null;
  const [data, setData] = useState<StatusResponse | null>(null);
  const [interval, setInterval] = useState<BillingInterval>("month");
  const [busy, setBusy] = useState<string | null>(null);
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isCheckoutReturnPending =
    checkoutState === "return" && checkoutStatus !== "failed" && checkoutStatus !== "cancelled";
  const isPlanActivated =
    data !== null && (expectedPlan ? data.entitlements.plan === expectedPlan : data.entitlements.plan !== "free");
  const isPollingForUpgrade = isCheckoutReturnPending && data !== null && !isPlanActivated && !pollTimedOut;

  const loadStatus = useCallback(async () => {
    const res = await fetch("/api/billing/status", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as StatusResponse;
    setData(json);
    if (json.entitlements.billingInterval) {
      setInterval(json.entitlements.billingInterval);
    }
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadStatus();
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let active = true;
    void fetch("/api/billing/status", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<StatusResponse>) : null))
      .then((json) => {
        if (!active || !json) return;
        setData(json);
        if (json.entitlements.billingInterval) {
          setInterval(json.entitlements.billingInterval);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isPollingForUpgrade) return;
    let active = true;
    let attempts = 0;
    let timer: number | undefined;

    const scheduleNext = () => {
      timer = window.setTimeout(async () => {
        if (!active) return;
        attempts += 1;
        try {
          const res = await fetch("/api/billing/status", { cache: "no-store" });
          if (res.ok) {
            const json = (await res.json()) as StatusResponse;
            if (!active) return;
            setData(json);
            if (json.entitlements.billingInterval) {
              setInterval(json.entitlements.billingInterval);
            }
            const upgraded = expectedPlan
              ? json.entitlements.plan === expectedPlan
              : json.entitlements.plan !== "free";
            if (upgraded) return;
          }
        } catch {
          // Ignore transient network errors and retry until timeout.
        }
        if (!active) return;
        if (attempts >= MAX_POLL_ATTEMPTS) {
          setPollTimedOut(true);
          return;
        }
        scheduleNext();
      }, POLL_INTERVAL_MS);
    };

    scheduleNext();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [isPollingForUpgrade, expectedPlan]);

  async function openPortal() {
    setBusy("portal");
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error ?? "Unable to open customer portal.");
      window.location.assign(json.url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to open customer portal.");
      setBusy(null);
    }
  }

  async function cancelSubscription() {
    if (!window.confirm("Cancel your subscription at the end of the current billing period? You keep paid access until then.")) return;
    setBusy("cancel");
    try {
      const res = await fetch("/api/billing/cancel", { method: "POST" });
      const json = (await res.json()) as { error?: string; currentPeriodEnd?: string | null };
      if (!res.ok) throw new Error(json.error ?? "Failed to cancel subscription.");
      toast.success(
        json.currentPeriodEnd
          ? `Subscription scheduled to cancel on ${formatDate(json.currentPeriodEnd)}.`
          : "Subscription scheduled to cancel at period end.",
      );
      await loadStatus();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel subscription.");
    } finally {
      setBusy(null);
    }
  }

  async function startCheckoutOrChange(targetPlan: PaidPlanId) {
    if (!data) return;
    const hasActivePaidSub =
      data.entitlements.subscribedPlan !== "free" &&
      (data.entitlements.status === "active" || data.entitlements.status === "trialing" || data.entitlements.status === "past_due");
    setBusy(`${targetPlan}-${interval}`);
    try {
      const endpoint = hasActivePaidSub ? "/api/billing/change-plan" : "/api/billing/checkout";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: targetPlan, interval }),
      });
      const json = (await res.json()) as { checkoutUrl?: string; pendingWebhook?: boolean; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Request failed.");
      if (json.checkoutUrl) {
        window.location.assign(json.checkoutUrl);
        return;
      }
      toast.success("Plan change submitted. Access updates automatically once confirmed by Dodo Payments.");
      await loadStatus();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update plan.");
    } finally {
      setBusy(null);
    }
  }

  if (!data) return <BillingSkeleton />;

  const ent = data.entitlements;
  const currentPlan = PLAN_BY_ID[ent.plan];
  const periodLabel = ent.currentPeriodEnd ? formatDate(ent.currentPeriodEnd) : "—";
  const statusTone =
    ent.status === "active" || ent.status === "trialing"
      ? "bg-[var(--success-bg)] text-[var(--success-fg)]"
      : ent.status === "past_due" || ent.status === "on_hold" || ent.status === "disputed"
        ? "bg-[var(--warn-bg)] text-[var(--warn-fg)]"
        : ent.status === "failed" || ent.status === "refunded"
          ? "bg-[#fef2f2] text-[#991b1b]"
          : "bg-[var(--pale)] text-[var(--blue)]";

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Account · Subscription"
        title="Billing"
        subtitle="Manage your Slingif plan, usage capacity, renewals, invoices, and payment method via Dodo Payments."
        action={
          <Link href="/app/settings" className="dash-btn dash-btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Settings
          </Link>
        }
      />

      {checkoutState === "return" && checkoutStatus === "failed" ? (
        <div role="alert" className="flex items-start gap-3 rounded-[16px] border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="font-semibold">Payment failed</div>
            <p className="mt-0.5">
              Your checkout payment did not go through, so your plan was not upgraded. Try again with a different payment method.
            </p>
          </div>
        </div>
      ) : isCheckoutReturnPending ? (
        isPlanActivated ? (
          <div role="status" className="flex items-start gap-3 rounded-[16px] border border-[#bfdbfe] bg-[#eff6ff] p-4 text-sm text-[#1e3a8a]">
            <SuccessCheck show className="mt-0.5 h-5 w-5 shrink-0 text-[#1d4ed8]" />
            <div>
              <div className="font-semibold">Plan active</div>
              <p className="mt-0.5">
                Your {currentPlan.name} plan is now active and confirmed by Dodo Payments.
              </p>
            </div>
          </div>
        ) : pollTimedOut ? (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#fcd34d] bg-[#fffbeb] p-4 text-sm text-[#92400e]">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold">Confirmation still pending</div>
                <p className="mt-0.5">
                  Taking longer than usual — click Refresh to check again.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void handleRefresh()}
              className="dash-btn dash-btn-secondary px-3.5 py-1.5 text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
        ) : (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#bfdbfe] bg-[#eff6ff] p-4 text-sm text-[#1e3a8a]">
            <div className="flex items-start gap-3">
              <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#1d4ed8]" aria-hidden="true" />
              <div>
                <div className="font-semibold">Confirming your payment with Dodo Payments...</div>
                <p className="mt-0.5">
                  Paid access activates automatically as soon as Dodo Payments confirms your payment via webhook (usually a few seconds).
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void handleRefresh()}
              className="dash-btn dash-btn-secondary px-3.5 py-1.5 text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
        )
      ) : null}

      {checkoutState === "cancelled" || (checkoutState === "return" && checkoutStatus === "cancelled") ? (
        <div role="status" className="dash-card p-4 text-sm text-[var(--body)]">
          Checkout was cancelled. No charges were made and your current plan has not changed.
        </div>
      ) : null}

      {ent.billingWarning ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#fcd34d] bg-[#fffbeb] p-4 text-sm text-[#92400e]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <div className="font-semibold">{ent.inGracePeriod ? "Grace period active" : "Billing attention needed"}</div>
              <p className="mt-0.5">{ent.billingWarning}</p>
            </div>
          </div>
          {ent.hasPortalAccess ? (
            <button
              type="button"
              disabled={busy === "portal"}
              onClick={() => void openPortal()}
              className="dash-btn rounded-full bg-[#92400e] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              Update payment method
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Current plan summary + capacity bars */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="dash-card flex flex-col justify-between gap-4 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted-ink)]">Current plan</div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-3xl leading-none text-[var(--ink)]">{currentPlan.name}</h2>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusTone}`}>
                  {ent.status === "active" || ent.status === "trialing" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : ent.status === "failed" || ent.status === "refunded" ? (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {ent.status.replace("_", " ")}
                </span>
              </div>
              <p className="mt-2 text-sm text-[var(--body)]">
                {ent.plan === "free"
                  ? "Includes 4 live searches/month (up to 100 saved leads). Upgrade to Pro or Studio for higher limits."
                  : ent.cancelAtPeriodEnd && ent.currentPeriodEnd
                    ? `Cancels at period end. Paid access continues until ${periodLabel}.`
                    : ent.currentPeriodEnd
                      ? `Next renewal date: ${periodLabel} (${ent.billingInterval === "year" ? "Annual" : "Monthly"}).`
                      : "Active subscription."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
            {ent.hasPortalAccess ? (
              <button
                type="button"
                disabled={busy === "portal"}
                onClick={() => void openPortal()}
                className="dash-btn dash-btn-secondary disabled:opacity-60"
              >
                {busy === "portal" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CreditCard className="h-4 w-4" aria-hidden="true" />}
                <TextStateSwap text={busy === "portal" ? "Opening portal…" : "Manage billing & invoices"} />
              </button>
            ) : null}
            {isSafeHttpsUrl(data.lastInvoiceUrl) ? (
              <a
                href={data.lastInvoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dash-btn dash-btn-secondary"
              >
                Latest receipt
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {ent.plan !== "free" && !ent.cancelAtPeriodEnd ? (
              <button
                type="button"
                disabled={busy === "cancel"}
                onClick={() => void cancelSubscription()}
                className="dash-btn rounded-full border border-[#fecaca] bg-[#fef2f2] px-4 py-2 text-sm font-semibold text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-60"
              >
                <TextStateSwap text={busy === "cancel" ? "Cancelling…" : "Cancel at period end"} />
              </button>
            ) : null}
          </div>
        </section>

        <section className="dash-card space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base text-[var(--ink)]">Plan capacity</h2>
            <span className="text-xs font-semibold tabular-nums text-[var(--blue)]">
              <AnimatedNumber value={data.usage.monthlyRuns} /> used
            </span>
          </div>
          <CapacityBar
            label="Live searches (this month)"
            value={data.usage.monthlyRuns}
            max={data.usage.maxMonthlyRuns}
            tone={data.usage.maxMonthlyRuns > 0 && data.usage.monthlyRuns >= data.usage.maxMonthlyRuns ? "danger" : "blue"}
          />
          <CapacityBar
            label="Saved leads"
            value={pipe.leads.length}
            max={ent.limits.maxSavedLeads}
            tone="success"
          />
          <CapacityBar
            label="Saved projects"
            value={pipe.runs.length}
            max={ent.limits.maxSavedRuns}
            tone="blue"
          />
        </section>
      </div>

      {/* Upgrade or switch plan */}
      <section className="dash-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg text-[var(--ink)]">Upgrade or switch plan</h2>
            <p className="mt-0.5 text-xs text-[var(--muted-ink)]">
              USD global pricing · INR/UPI available at Dodo checkout. Separate from your own client website price.
            </p>
          </div>
          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line-cool)] bg-[var(--canvas)] p-1"
          >
            <button
              type="button"
              aria-pressed={interval === "month"}
              onClick={() => setInterval("month")}
              className={`dash-btn rounded-full px-3.5 py-1.5 text-xs font-semibold ${interval === "month" ? "bg-[var(--ink)] text-white" : "text-[var(--body)] hover:text-[var(--ink)]"}`}
            >
              Monthly
            </button>
            <button
              type="button"
              aria-pressed={interval === "year"}
              onClick={() => setInterval("year")}
              className={`dash-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${interval === "year" ? "bg-[var(--ink)] text-white" : "text-[var(--body)] hover:text-[var(--ink)]"}`}
            >
              Yearly
              <span className="rounded-full bg-[var(--success-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--success-fg)]">
                {ANNUAL_BADGE}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {PLANS.filter((p) => p.id !== "free").map((plan) => {
            const paidId = plan.id as PaidPlanId;
            const isCurrent = ent.subscribedPlan === paidId && ent.billingInterval === interval && !ent.cancelAtPeriodEnd && ent.plan === paidId;
            const configured = data.checkoutAvailability[paidId][interval];
            const price = interval === "year" ? `$${plan.yearlyUsd}` : `$${plan.monthlyUsd}`;
            const periodText = interval === "year" ? "/year" : "/month";
            const key = `${paidId}-${interval}`;
            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-[16px] border p-5 transition-colors ${
                  plan.popular
                    ? "border-[var(--line-cool)] bg-[var(--pale)]/35"
                    : "border-[var(--line)] bg-white"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg text-[var(--ink)]">{plan.name}</h3>
                    {plan.popular ? (
                      <span className="rounded-full bg-[var(--ink)] px-2 py-0.5 text-[10px] font-semibold text-white">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <div className="tabular-nums">
                    <span className="font-display text-2xl text-[var(--ink)]">
                      <AnimatedNumber value={price} />
                    </span>
                    <span className="text-xs text-[var(--muted-ink)]">{periodText}</span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-[var(--muted-ink)]">{plan.tagline}</p>
                <ul className="mt-4 flex-1 space-y-2 text-xs text-[var(--body)]">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success-fg)]" strokeWidth={2.5} aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  {isCurrent ? (
                    <span className="inline-flex w-full items-center justify-center rounded-full bg-[var(--cream)] px-4 py-2.5 text-xs font-semibold text-[var(--muted-ink)]">
                      Current plan
                    </span>
                  ) : configured ? (
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void startCheckoutOrChange(paidId)}
                      className="dash-btn dash-btn-primary w-full py-2.5 text-xs disabled:opacity-60"
                    >
                      {busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
                      <TextStateSwap
                        text={
                          busy === key
                            ? "Opening checkout…"
                            : ent.plan === "free"
                              ? `Upgrade to ${plan.name}`
                              : `Switch to ${plan.name}`
                        }
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-full border border-[var(--line-cool)] bg-[var(--canvas)] px-4 py-2.5 text-xs font-semibold text-[var(--muted-ink)]"
                    >
                      Coming soon
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-[var(--muted-ink)]">
        Payments are processed by Dodo Payments (Merchant of Record). Read our{" "}
        <Link href="/refund-policy" className="font-semibold text-[var(--blue)] hover:underline">
          Refund &amp; Cancellation Policy
        </Link>{" "}
        or return to{" "}
        <Link href="/app/settings" className="font-semibold text-[var(--blue)] hover:underline">
          Settings
        </Link>
        .
      </p>
    </div>
  );
}

export default function BillingSettingsPage() {
  return (
    <Suspense fallback={<BillingSkeleton />}>
      <BillingSettingsInner />
    </Suspense>
  );
}

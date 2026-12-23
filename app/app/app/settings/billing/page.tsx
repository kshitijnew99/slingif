"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowUpRight, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHead } from "@/components/dashboard/PageHead";
import type { Entitlements } from "@/lib/entitlements";
import {
  ANNUAL_BADGE,
  PLAN_BY_ID,
  PLANS,
  type BillingInterval,
  type CheckoutAvailability,
  type PaidPlanId,
} from "@/lib/pricing";

type StatusResponse = {
  entitlements: Entitlements;
  usage: { monthlyRuns: number; maxMonthlyRuns: number };
  lastInvoiceUrl: string | null;
  checkoutAvailability: CheckoutAvailability;
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function BillingSettingsInner() {
  const params = useSearchParams();
  const checkoutState = params.get("checkout");
  const [data, setData] = useState<StatusResponse | null>(null);
  const [interval, setInterval] = useState<BillingInterval>("month");
  const [busy, setBusy] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    const res = await fetch("/api/billing/status", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as StatusResponse;
    setData(json);
    if (json.entitlements.billingInterval) {
      setInterval(json.entitlements.billingInterval);
    }
  }, []);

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
    if (!window.confirm("Cancel your subscription at the end of the current billing period?")) return;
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

  if (!data) {
    return (
      <div>
        <PageHead title="Billing" subtitle="Subscription plan, renewals, invoices, and payment method." />
        <p className="text-sm text-[var(--muted-ink)]">Loading billing details…</p>
      </div>
    );
  }

  const ent = data.entitlements;
  const currentPlan = PLAN_BY_ID[ent.plan];
  const periodLabel = ent.currentPeriodEnd ? formatDate(ent.currentPeriodEnd) : "—";

  return (
    <div className="space-y-5">
      <PageHead
        title="Billing"
        subtitle="Manage your Slingif subscription, renewals, invoices, and payment method via Dodo Payments."
      />

      {checkoutState === "return" ? (
        <div className="flex items-start gap-3 rounded-[16px] border border-[#bfdbfe] bg-[#eff6ff] p-4 text-sm text-[#1e3a8a]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <div className="font-semibold">Checkout submitted</div>
            <p className="mt-0.5">
              Paid access activates automatically as soon as Dodo Payments confirms your payment via webhook (usually a few seconds). Refresh if your plan still shows Free.
            </p>
          </div>
        </div>
      ) : null}

      {checkoutState === "cancelled" ? (
        <div className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm text-[var(--body)]">
          Checkout was cancelled. No charges were made and your current plan has not changed.
        </div>
      ) : null}

      {ent.billingWarning ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#fcd34d] bg-[#fffbeb] p-4 text-sm text-[#92400e]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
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
              className="rounded-full bg-[#92400e] px-4 py-2 text-xs font-semibold text-white"
            >
              Update payment method
            </button>
          ) : null}
        </div>
      ) : null}

      <section className="rounded-[18px] border border-[var(--line)] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-ink)]">Current plan</div>
            <div className="mt-1 flex items-center gap-2.5">
              <h2 className="font-display text-2xl text-[var(--ink)]">{currentPlan.name}</h2>
              <span className="rounded-full bg-[var(--pale)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--blue)]">
                {ent.status.replace("_", " ")}
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--body)]">
              {ent.plan === "free"
                ? "Seeded Bandra demo mode. Upgrade to unlock live city searches and higher limits."
                : ent.cancelAtPeriodEnd && ent.currentPeriodEnd
                  ? `Cancels at period end. Paid access continues until ${periodLabel}.`
                  : ent.currentPeriodEnd
                    ? `Next renewal date: ${periodLabel} (${ent.billingInterval === "year" ? "Annual" : "Monthly"}).`
                    : "Active subscription."}
            </p>
            <p className="mt-2 text-xs text-[var(--muted-ink)]">
              Live searches this month: <strong>{data.usage.monthlyRuns}</strong> / {data.usage.maxMonthlyRuns} · Saved lead limit: <strong>{ent.limits.maxSavedLeads}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {ent.hasPortalAccess ? (
              <button
                type="button"
                disabled={busy === "portal"}
                onClick={() => void openPortal()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--cream)] disabled:opacity-60"
              >
                {busy === "portal" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                Manage billing &amp; invoices
              </button>
            ) : null}
            {data.lastInvoiceUrl ? (
              <a
                href={data.lastInvoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
              >
                Latest receipt <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : null}
            {ent.plan !== "free" && !ent.cancelAtPeriodEnd ? (
              <button
                type="button"
                disabled={busy === "cancel"}
                onClick={() => void cancelSubscription()}
                className="rounded-full border border-[#fecaca] bg-[#fef2f2] px-4 py-2 text-sm font-semibold text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-60"
              >
                {busy === "cancel" ? "Cancelling…" : "Cancel at period end"}
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-[18px] border border-[var(--line)] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg text-[var(--ink)]">Upgrade or switch plan</h2>
            <p className="text-xs text-[var(--muted-ink)]">
              USD global pricing · INR/UPI available at Dodo checkout. Separate from your own client website price.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line-cool)] bg-[#f8fafc] p-1">
            <button
              type="button"
              onClick={() => setInterval("month")}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${interval === "month" ? "bg-[var(--ink)] text-white" : "text-[var(--body)]"}`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval("year")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${interval === "year" ? "bg-[var(--ink)] text-white" : "text-[var(--body)]"}`}
            >
              Yearly <span className="rounded-full bg-[#dcfce7] px-1.5 py-0.5 text-[10px] text-[#166534]">{ANNUAL_BADGE}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PLANS.filter((p) => p.id !== "free").map((plan) => {
            const paidId = plan.id as PaidPlanId;
            const isCurrent = ent.subscribedPlan === paidId && ent.billingInterval === interval && !ent.cancelAtPeriodEnd;
            const configured = data.checkoutAvailability[paidId][interval];
            const price = interval === "year" ? `$${plan.yearlyUsd}/year` : `$${plan.monthlyUsd}/month`;
            const key = `${paidId}-${interval}`;
            return (
              <div key={plan.id} className="flex flex-col rounded-[16px] border border-[var(--line)] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-display text-lg text-[var(--ink)]">{plan.name}</div>
                  <div className="font-display text-lg tabular-nums text-[var(--ink)]">{price}</div>
                </div>
                <p className="mt-1 text-xs text-[var(--muted-ink)]">{plan.tagline}</p>
                <ul className="mt-3 flex-1 space-y-1 text-xs text-[var(--body)]">
                  {plan.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
                <div className="mt-4">
                  {isCurrent ? (
                    <span className="inline-flex w-full items-center justify-center rounded-full bg-[var(--cream)] px-4 py-2 text-xs font-semibold text-[var(--muted-ink)]">
                      Current plan
                    </span>
                  ) : configured ? (
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void startCheckoutOrChange(paidId)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--blue)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                      {busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                      {ent.subscribedPlan === "free" ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-full border border-[var(--line-cool)] bg-[#f8fafc] px-4 py-2 text-xs font-semibold text-[#64748b]"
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
        Payments are processed by Dodo Payments (Merchant of Record). See our{" "}
        <Link href="/refund-policy" className="font-semibold text-[var(--blue)] hover:underline">
          Refund &amp; Cancellation Policy
        </Link>{" "}
        or{" "}
        <Link href="/app/settings" className="font-semibold text-[var(--blue)] hover:underline">
          back to Settings
        </Link>
        .
      </p>
    </div>
  );
}

export default function BillingSettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--muted-ink)]">Loading billing…</p>}>
      <BillingSettingsInner />
    </Suspense>
  );
}

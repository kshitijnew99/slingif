"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Check, Loader2, Minus } from "lucide-react";
import { toast } from "sonner";
import {
  ANNUAL_BADGE,
  PLANS,
  TOOL_PRICING,
  type BillingInterval,
  type CheckoutAvailability,
  type PaidPlanId,
} from "@/lib/pricing";

export function PricingPlans({
  checkoutAvailability,
  showComparison = true,
  compact = false,
}: {
  checkoutAvailability: CheckoutAvailability;
  showComparison?: boolean;
  compact?: boolean;
}) {
  const [interval, setInterval] = useState<BillingInterval>("month");
  const [loadingPlan, setLoadingPlan] = useState<PaidPlanId | null>(null);
  const { isSignedIn } = useAuth();
  const router = useRouter();

  async function startCheckout(planId: PaidPlanId) {
    if (!isSignedIn) {
      router.push(`/login?redirect_url=${encodeURIComponent("/pricing")}`);
      return;
    }
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: planId, interval }),
      });
      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        throw new Error(data.error ?? "Unable to start checkout.");
      }
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to start checkout.");
      setLoadingPlan(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col items-center justify-center gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-full border border-[var(--line-cool)] bg-white p-1 shadow-[0_6px_18px_rgba(30,58,95,0.06)]"
          role="group"
          aria-label="Billing interval"
        >
          <button
            type="button"
            onClick={() => setInterval("month")}
            aria-pressed={interval === "month"}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              interval === "month" ? "bg-[var(--ink)] text-white" : "text-[var(--body)] hover:text-[var(--ink)]"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval("year")}
            aria-pressed={interval === "year"}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              interval === "year" ? "bg-[var(--ink)] text-white" : "text-[var(--body)] hover:text-[var(--ink)]"
            }`}
          >
            <span>Yearly</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                interval === "year" ? "bg-[#22c55e] text-[#052e16]" : "bg-[#dcfce7] text-[#166534]"
              }`}
            >
              {ANNUAL_BADGE}
            </span>
          </button>
        </div>
        <p className="text-center text-xs text-[var(--muted-ink)]">
          Global pricing in USD · INR, UPI &amp; cards supported at checkout via Dodo Payments (Merchant of Record).
        </p>
      </div>

      <div className={`mt-8 grid gap-5 ${compact ? "md:grid-cols-3" : "lg:grid-cols-3"}`}>
        {PLANS.map((plan) => {
          const isFree = plan.id === "free";
          const price = interval === "year" ? plan.yearlyUsd : plan.monthlyUsd;
          const periodLabel = isFree ? "forever" : interval === "year" ? "/year" : "/month";
          const effectiveMonthly = !isFree && interval === "year" ? Math.round((plan.yearlyUsd / 12) * 100) / 100 : null;
          const available = plan.id === "free" ? true : checkoutAvailability[plan.id][interval];

          return (
            <article
              key={plan.id}
              className={`flex flex-col rounded-[24px] bg-white p-6 ${
                plan.popular
                  ? "border-2 border-[#3b82f6] shadow-[0_20px_44px_rgba(30,58,95,0.12)]"
                  : "border border-[#dbe4f0] shadow-[0_10px_28px_rgba(30,58,95,0.06)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl text-[var(--ink)]">{plan.name}</h2>
                  <p className="mt-1 text-sm text-[var(--muted-ink)]">{plan.tagline}</p>
                </div>
                {plan.popular ? (
                  <span className="shrink-0 rounded-full bg-[#1e3a5f] px-3 py-1 text-xs font-semibold text-white">
                    Most Popular
                  </span>
                ) : null}
              </div>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                  ${price}
                </span>
                <span className="text-sm font-medium text-[var(--muted-ink)]">{periodLabel}</span>
              </div>
              {effectiveMonthly !== null ? (
                <p className="mt-1 text-xs font-semibold text-[#166534]">
                  {ANNUAL_BADGE} · ~${effectiveMonthly}/mo billed annually
                </p>
              ) : !isFree ? (
                <p className="mt-1 text-xs text-[var(--muted-ink)]">
                  Save ${(plan.monthlyUsd * 12) - plan.yearlyUsd}/yr with yearly billing
                </p>
              ) : (
                <p className="mt-1 text-xs text-[var(--muted-ink)]">No credit card required</p>
              )}

              <ul className="mt-6 flex-1 space-y-2.5 border-t border-[#e8edf3] pt-5 text-sm text-[var(--body)]">
                {plan.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0b6bff]" strokeWidth={2.5} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-2">
                {isFree ? (
                  <Link
                    href="/signup"
                    className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#dbe4f0] bg-white px-4 text-sm font-semibold text-[#1e3a5f] transition hover:bg-[#f4f8ff]"
                  >
                    Start free →
                  </Link>
                ) : available ? (
                  <button
                    type="button"
                    disabled={loadingPlan !== null}
                    onClick={() => void startCheckout(plan.id as PaidPlanId)}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition disabled:opacity-60 ${
                      plan.popular
                        ? "bg-[var(--blue)] text-white hover:opacity-90"
                        : "bg-[var(--ink)] text-white hover:opacity-90"
                    }`}
                  >
                    {loadingPlan === plan.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Redirecting to checkout…
                      </>
                    ) : (
                      `Upgrade to ${plan.name} →`
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex min-h-[44px] w-full cursor-not-allowed items-center justify-center rounded-full border border-[#dbe4f0] bg-[#f8fafc] px-4 text-sm font-semibold text-[#64748b]"
                    title="Checkout will enable as soon as Dodo Payments product IDs are configured."
                  >
                    Coming soon
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {showComparison ? (
        <div className="mt-10 overflow-x-auto rounded-[24px] border border-[#dbe4f0] bg-white shadow-[0_10px_28px_rgba(30,58,95,0.05)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e8edf3] bg-[#f8fafc]">
                <th className="px-5 py-4 font-semibold text-[var(--muted-ink)]">Feature comparison</th>
                <th className="px-5 py-4 text-center font-display font-bold text-[var(--ink)]">Free ($0)</th>
                <th className="px-5 py-4 text-center font-display font-bold text-[var(--ink)]">
                  Pro ({interval === "year" ? "$190/yr" : "$19/mo"})
                </th>
                <th className="px-5 py-4 text-center font-display font-bold text-[var(--ink)]">
                  Studio ({interval === "year" ? "$390/yr" : "$39/mo"})
                </th>
              </tr>
            </thead>
            <tbody>
              {TOOL_PRICING.groups.map((group) => (
                <ComparisonGroup key={group.name} group={group} />
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

function ComparisonCell({ value }: { value: boolean | string }) {
  if (typeof value === "string") {
    return <span className="font-semibold text-[var(--ink)]">{value}</span>;
  }
  if (value) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#e8f1ff] text-[#0b6bff]" aria-label="Included">
        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f1f5f9] text-[#94a3b8]" aria-label="Not included">
      <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
    </span>
  );
}

function ComparisonGroup({ group }: { group: (typeof TOOL_PRICING.groups)[number] }) {
  return (
    <>
      <tr className="border-b border-[#e8edf3] bg-[#fafcff]">
        <td colSpan={4} className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-ink)]">
          {group.name}
        </td>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.label} className="border-b border-[#eef2f6] last:border-b-0">
          <td className="px-5 py-3 font-medium text-[var(--body)]">{row.label}</td>
          <td className="px-5 py-3 text-center"><ComparisonCell value={row.free} /></td>
          <td className="px-5 py-3 text-center"><ComparisonCell value={row.pro} /></td>
          <td className="px-5 py-3 text-center"><ComparisonCell value={row.studio} /></td>
        </tr>
      ))}
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CreditCard,
  FileText,
  HelpCircle,
  Loader2,
  LogOut,
  RotateCcw,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { usePipeline } from "./pipeline-context";
import { AnimatedNumber, CapacityBar, SuccessCheck, TextStateSwap } from "./motion";
import { CURRENCY_OPTIONS, currencyExample, type OfferCurrency } from "@/lib/currency";
import { readPrefs, writePrefs, type Prefs } from "@/lib/session";
import type { Entitlements } from "@/lib/entitlements";
import {
  ANNUAL_BADGE,
  PLAN_BY_ID,
  PLANS,
  type BillingInterval,
  type CheckoutAvailability,
  type PaidPlanId,
} from "@/lib/pricing";

export type SettingsTab = "general" | "targeting" | "offer" | "billing" | "workspace" | "help";

type BillingStatusPayload = {
  entitlements: Entitlements;
  usage: { monthlyRuns: number; maxMonthlyRuns: number };
  lastInvoiceUrl: string | null;
  checkoutAvailability: CheckoutAvailability;
};

const TABS: { id: SettingsTab; label: string; icon: LucideIcon }[] = [
  { id: "general", label: "General", icon: Settings },
  { id: "targeting", label: "Targeting", icon: Target },
  { id: "offer", label: "Offer & outreach", icon: SlidersHorizontal },
  { id: "billing", label: "Billing & plan", icon: CreditCard },
  { id: "workspace", label: "Workspace", icon: Sparkles },
  { id: "help", label: "Help & legal", icon: HelpCircle },
];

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
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long", day: "numeric" }).format(new Date(ms));
}

export function SettingsModal({
  open,
  initialTab = "general",
  onClose,
  onSignOut,
  name,
  email,
  avatarUrl,
}: {
  open: boolean;
  initialTab?: SettingsTab;
  onClose: () => void;
  onSignOut: () => void;
  name: string;
  email: string;
  avatarUrl?: string | null;
}) {
  const pipe = usePipeline();
  const router = useRouter();
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [prefs, setPrefs] = useState<Prefs>(() => readPrefs());
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");
  const [billing, setBilling] = useState<BillingStatusPayload | null>(null);
  const [interval, setInterval] = useState<BillingInterval>("month");
  const [busy, setBusy] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      const raf = window.requestAnimationFrame(() => {
        setTab(initialTab);
        setPrefs(readPrefs());
        setSaveState("idle");
      });
      void fetch("/api/billing/status", { cache: "no-store" })
        .then((res) => (res.ok ? (res.json() as Promise<BillingStatusPayload>) : null))
        .then((json) => {
          if (!json) return;
          setBilling(json);
          if (json.entitlements.billingInterval) setInterval(json.entitlements.billingInterval);
        })
        .catch(() => {});
      prevOpenRef.current = true;
      return () => window.cancelAnimationFrame(raf);
    }
    if (!open) prevOpenRef.current = false;
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!open) return null;

  function savePrefs(e: React.FormEvent) {
    e.preventDefault();
    writePrefs(prefs);
    setSaveState("saved");
    toast.success("Settings saved");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSaveState("idle"), 2200);
  }

  async function refreshBilling() {
    const res = await fetch("/api/billing/status", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as BillingStatusPayload;
    setBilling(json);
    if (json.entitlements.billingInterval) setInterval(json.entitlements.billingInterval);
  }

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
      await refreshBilling();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel subscription.");
    } finally {
      setBusy(null);
    }
  }

  async function startCheckoutOrChange(targetPlan: PaidPlanId) {
    if (!billing) return;
    const hasActivePaidSub =
      billing.entitlements.subscribedPlan !== "free" &&
      (billing.entitlements.status === "active" || billing.entitlements.status === "trialing" || billing.entitlements.status === "past_due");
    setBusy(`${targetPlan}-${interval}`);
    try {
      const endpoint = hasActivePaidSub ? "/api/billing/change-plan" : "/api/billing/checkout";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: targetPlan, interval }),
      });
      const json = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Request failed.");
      if (json.checkoutUrl) {
        window.location.assign(json.checkoutUrl);
        return;
      }
      toast.success("Plan change submitted. Access updates automatically once confirmed by Dodo Payments.");
      await refreshBilling();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update plan.");
    } finally {
      setBusy(null);
    }
  }

  const activeTitle = TABS.find((t) => t.id === tab)?.label ?? "Settings";
  const ent = billing?.entitlements ?? null;
  const planName = ent ? PLAN_BY_ID[ent.plan].name : "Free";
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("") || "SL";

  return (
    <div
      className="sb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/35 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="sb-modal flex h-[min(680px,calc(100dvh/var(--app-zoom,1)-2rem))] w-full max-w-[880px] flex-col overflow-hidden rounded-[22px] border border-[var(--line)] bg-white shadow-[0_28px_80px_rgba(10,46,92,0.22)] sm:flex-row"
      >
        {/* Left Navigation Rail (Meta Muse AI style, Slingif light theme) */}
        <aside className="flex shrink-0 flex-col border-b border-[var(--line)] bg-[var(--canvas)] p-3 sm:w-[228px] sm:border-b-0 sm:border-e sm:p-4">
          <div className="mb-3 flex items-center justify-between px-1 sm:mb-4">
            <h2 className="font-display text-lg text-[var(--ink)]">Settings</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="dash-btn flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--muted-ink)] hover:text-[var(--ink)] sm:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto sm:flex-col sm:overflow-visible">
            {TABS.map((t) => {
              const active = tab === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setSaveState("idle");
                  }}
                  aria-current={active ? "true" : undefined}
                  className={`dash-btn flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-start text-[13.5px] font-medium ${
                    active
                      ? "bg-white text-[var(--ink)] shadow-[0_1px_3px_rgba(10,46,92,0.08),inset_0_0_0_1px_var(--line)]"
                      : "text-[var(--body)] hover:bg-white/70 hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-[var(--blue)]" : "text-[var(--muted-ink)]"}`}
                    strokeWidth={active ? 2.1 : 1.75}
                    aria-hidden="true"
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto hidden border-t border-[var(--line)] pt-3 sm:block">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="dash-btn flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-[13.5px] font-medium text-[var(--body)] hover:bg-white hover:text-[#991b1b]"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Right Scrollable Content Pane */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-5 py-4 sm:px-6">
            <h3 className="font-display text-lg text-[var(--ink)]">{activeTitle}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="dash-btn hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--canvas)] text-[var(--muted-ink)] hover:bg-[var(--cream)] hover:text-[var(--ink)] sm:flex"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
            {tab === "general" && (
              <form onSubmit={savePrefs} className="space-y-5">
                {/* Account card */}
                <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- external Clerk avatar URL
                    <img src={avatarUrl} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-[var(--line)]" />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--pale)] text-xs font-bold text-[var(--blue)]">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[var(--ink)]">{name}</div>
                    <div className="truncate text-xs text-[var(--muted-ink)]">{email}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--pale)] px-2.5 py-0.5 text-xs font-semibold text-[var(--blue)]">
                    {planName}
                  </span>
                </div>

                {/* Usage summary (Meta Muse AI style) */}
                {billing ? (
                  <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-[0.06em] text-[var(--muted-ink)]">Usage</span>
                      <span className="font-semibold tabular-nums text-[var(--ink)]">
                        <AnimatedNumber value={billing.usage.monthlyRuns} /> / {billing.usage.maxMonthlyRuns} searches
                      </span>
                    </div>
                    <CapacityBar
                      label={`${planName} plan — live searches this month`}
                      value={billing.usage.monthlyRuns}
                      max={billing.usage.maxMonthlyRuns}
                      tone={billing.usage.maxMonthlyRuns > 0 && billing.usage.monthlyRuns >= billing.usage.maxMonthlyRuns ? "danger" : "blue"}
                    />
                    <CapacityBar
                      label="Saved leads"
                      value={pipe.allLeads.length}
                      max={billing.entitlements.limits.maxSavedLeads}
                      tone="success"
                    />
                    <button
                      type="button"
                      onClick={() => setTab("billing")}
                      className="dash-btn inline-flex items-center gap-1 text-xs font-semibold text-[var(--blue)] hover:underline"
                    >
                      {billing.entitlements.plan === "free" ? "Upgrade plan" : "Manage billing & plan"}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}

                {/* Profile form */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="modal-name" className="dash-label">Name</label>
                    <input id="modal-name" autoComplete="name" className="dash-input" value={prefs.name} onChange={(e) => setPrefs({ ...prefs, name: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="modal-email" className="dash-label">Email</label>
                    <input id="modal-email" type="email" autoComplete="email" className="dash-input" value={prefs.email} onChange={(e) => setPrefs({ ...prefs, email: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="modal-wa" className="dash-label">WhatsApp number</label>
                    <input id="modal-wa" type="tel" inputMode="tel" placeholder="+91 98765 43210" className="dash-input" value={prefs.whatsapp} onChange={(e) => setPrefs({ ...prefs, whatsapp: e.target.value })} />
                  </div>
                </div>

                <div className="flex justify-end border-t border-[var(--line)] pt-4">
                  <button type="submit" className="dash-btn dash-btn-primary">
                    {saveState === "saved" ? <SuccessCheck show className="h-4 w-4 text-white" strokeWidth={2.6} /> : null}
                    <TextStateSwap text={saveState === "saved" ? "Changes saved" : "Save changes"} />
                  </button>
                </div>
              </form>
            )}

            {tab === "targeting" && (
              <form onSubmit={savePrefs} className="space-y-5">
                <p className="text-sm text-[var(--muted-ink)]">
                  These defaults pre-fill the Scrape form each time you start a new run.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="modal-niche" className="dash-label">Default niche</label>
                    <input id="modal-niche" placeholder="Dentist" className="dash-input" value={prefs.niches[0] ?? ""} onChange={(e) => setPrefs({ ...prefs, niches: [e.target.value] })} />
                  </div>
                  <div>
                    <label htmlFor="modal-city" className="dash-label">Default city</label>
                    <input id="modal-city" placeholder="Bandra, Mumbai" className="dash-input" value={prefs.city} onChange={(e) => setPrefs({ ...prefs, city: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="modal-count" className="dash-label">Leads per search</label>
                    <input id="modal-count" type="number" inputMode="numeric" min={1} max={50} className="dash-input tabular-nums" value={prefs.count} onChange={(e) => setPrefs({ ...prefs, count: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="flex justify-end border-t border-[var(--line)] pt-4">
                  <button type="submit" className="dash-btn dash-btn-primary">
                    {saveState === "saved" ? <SuccessCheck show className="h-4 w-4 text-white" strokeWidth={2.6} /> : null}
                    <TextStateSwap text={saveState === "saved" ? "Changes saved" : "Save changes"} />
                  </button>
                </div>
              </form>
            )}

            {tab === "offer" && (
              <form onSubmit={savePrefs} className="space-y-5">
                <p className="text-sm text-[var(--muted-ink)]">
                  Set the one-time website fee you pitch to local clients. This is separate from your Slingif subscription.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="modal-currency" className="dash-label">Offer currency</label>
                    <select id="modal-currency" className="dash-input" value={prefs.offerCurrency} onChange={(e) => setPrefs({ ...prefs, offerCurrency: e.target.value as OfferCurrency })}>
                      {CURRENCY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="modal-price" className="dash-label">Default offer price</label>
                    <input
                      id="modal-price"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      placeholder={`Optional (e.g. ${currencyExample(prefs.offerCurrency)})`}
                      className="dash-input tabular-nums"
                      value={prefs.offerPrice > 0 ? prefs.offerPrice : ""}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        setPrefs({ ...prefs, offerPrice: raw === "" ? 0 : Math.max(0, Number(raw) || 0) });
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-limit" className="dash-label">Daily outreach limit</label>
                    <input id="modal-limit" type="number" inputMode="numeric" min={1} className="dash-input tabular-nums" value={prefs.dailyLimit} onChange={(e) => setPrefs({ ...prefs, dailyLimit: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label htmlFor="modal-lang" className="dash-label">Outreach language</label>
                    <select id="modal-lang" className="dash-input" value={prefs.language} onChange={(e) => setPrefs({ ...prefs, language: e.target.value as Prefs["language"] })}>
                      <option value="hinglish">Hinglish</option>
                      <option value="english">English</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="modal-platform" className="dash-label">Builder platform</label>
                    <select id="modal-platform" className="dash-input" value={prefs.platform} onChange={(e) => setPrefs({ ...prefs, platform: e.target.value })}>
                      <option value="lovable">Lovable</option>
                      <option value="bolt">Bolt.new</option>
                      <option value="claude-code">Claude Code</option>
                      <option value="codex">Codex</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end border-t border-[var(--line)] pt-4">
                  <button type="submit" className="dash-btn dash-btn-primary">
                    {saveState === "saved" ? <SuccessCheck show className="h-4 w-4 text-white" strokeWidth={2.6} /> : null}
                    <TextStateSwap text={saveState === "saved" ? "Changes saved" : "Save changes"} />
                  </button>
                </div>
              </form>
            )}

            {tab === "billing" && (
              <div className="space-y-5">
                {!billing ? (
                  <p className="text-sm text-[var(--muted-ink)]">Loading billing details…</p>
                ) : (
                  <>
                    {billing.entitlements.billingWarning ? (
                      <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fcd34d] bg-[#fffbeb] p-3.5 text-xs text-[#92400e]">
                        <span className="flex items-center gap-2 font-medium">
                          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {billing.entitlements.billingWarning}
                        </span>
                        {billing.entitlements.hasPortalAccess ? (
                          <button type="button" onClick={() => void openPortal()} className="dash-btn rounded-full bg-[#92400e] px-3 py-1 font-semibold text-white">
                            Update payment
                          </button>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted-ink)]">Current plan</div>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="font-display text-2xl text-[var(--ink)]">{PLAN_BY_ID[billing.entitlements.plan].name}</span>
                            <span className="rounded-full bg-[var(--pale)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--blue)]">
                              {billing.entitlements.status.replace("_", " ")}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--muted-ink)]">
                            {billing.entitlements.plan === "free"
                              ? "Demo mode active. Upgrade to unlock live city searches."
                              : billing.entitlements.cancelAtPeriodEnd && billing.entitlements.currentPeriodEnd
                                ? `Cancels on ${formatDate(billing.entitlements.currentPeriodEnd)}.`
                                : billing.entitlements.currentPeriodEnd
                                  ? `Renews ${formatDate(billing.entitlements.currentPeriodEnd)}.`
                                  : "Active subscription."}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {billing.entitlements.hasPortalAccess ? (
                            <button type="button" disabled={busy === "portal"} onClick={() => void openPortal()} className="dash-btn dash-btn-secondary py-1.5 text-xs">
                              {busy === "portal" ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />}
                              Portal
                            </button>
                          ) : null}
                          {isSafeHttpsUrl(billing.lastInvoiceUrl) ? (
                            <a href={billing.lastInvoiceUrl} target="_blank" rel="noopener noreferrer" className="dash-btn dash-btn-secondary py-1.5 text-xs">
                              Receipt <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : null}
                          {billing.entitlements.plan !== "free" && !billing.entitlements.cancelAtPeriodEnd ? (
                            <button type="button" disabled={busy === "cancel"} onClick={() => void cancelSubscription()} className="dash-btn rounded-full border border-[#fecaca] bg-[#fef2f2] px-3 py-1.5 text-xs font-semibold text-[#991b1b]">
                              {busy === "cancel" ? "Cancelling…" : "Cancel"}
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <CapacityBar label="Live searches / mo" value={billing.usage.monthlyRuns} max={billing.usage.maxMonthlyRuns} />
                        <CapacityBar label="Saved leads" value={pipe.allLeads.length} max={billing.entitlements.limits.maxSavedLeads} tone="success" />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--ink)]">Plans (USD · INR/UPI via Dodo)</span>
                      <div role="group" aria-label="Billing interval" className="inline-flex rounded-full border border-[var(--line-cool)] bg-[var(--canvas)] p-0.5">
                        <button type="button" aria-pressed={interval === "month"} onClick={() => setInterval("month")} className={`dash-btn rounded-full px-3 py-1 text-xs font-semibold ${interval === "month" ? "bg-[var(--ink)] text-white" : "text-[var(--body)]"}`}>
                          Monthly
                        </button>
                        <button type="button" aria-pressed={interval === "year"} onClick={() => setInterval("year")} className={`dash-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${interval === "year" ? "bg-[var(--ink)] text-white" : "text-[var(--body)]"}`}>
                          Yearly
                          <span className="rounded-full bg-[var(--success-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--success-fg)]">{ANNUAL_BADGE}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {PLANS.filter((p) => p.id !== "free").map((plan) => {
                        const paidId = plan.id as PaidPlanId;
                        const isCurrent =
                          billing.entitlements.subscribedPlan === paidId &&
                          billing.entitlements.billingInterval === interval &&
                          !billing.entitlements.cancelAtPeriodEnd &&
                          billing.entitlements.plan === paidId;
                        const configured = billing.checkoutAvailability[paidId][interval];
                        const price = interval === "year" ? `$${plan.yearlyUsd}` : `$${plan.monthlyUsd}`;
                        const key = `${paidId}-${interval}`;
                        return (
                          <div key={plan.id} className={`flex flex-col rounded-2xl border p-4 ${plan.popular ? "border-[var(--line-cool)] bg-[var(--pale)]/30" : "border-[var(--line)]"}`}>
                            <div className="flex items-baseline justify-between">
                              <span className="font-display text-base text-[var(--ink)]">{plan.name}</span>
                              <span className="font-display text-lg tabular-nums text-[var(--ink)]">
                                {price}<span className="font-sans text-xs font-normal text-[var(--muted-ink)]">{interval === "year" ? "/yr" : "/mo"}</span>
                              </span>
                            </div>
                            <ul className="mt-3 flex-1 space-y-1.5 text-xs text-[var(--body)]">
                              {plan.highlights.slice(0, 4).map((h) => (
                                <li key={h} className="flex items-start gap-1.5">
                                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success-fg)]" aria-hidden="true" />
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="mt-4">
                              {isCurrent ? (
                                <span className="inline-flex w-full justify-center rounded-full bg-[var(--cream)] px-3 py-2 text-xs font-semibold text-[var(--muted-ink)]">Current plan</span>
                              ) : configured ? (
                                <button type="button" disabled={busy !== null} onClick={() => void startCheckoutOrChange(paidId)} className="dash-btn dash-btn-primary w-full py-2 text-xs">
                                  {busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
                                  {billing.entitlements.plan === "free" ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`}
                                </button>
                              ) : (
                                <button type="button" disabled className="inline-flex w-full justify-center rounded-full border border-[var(--line-cool)] bg-[var(--canvas)] px-3 py-2 text-xs font-semibold text-[var(--muted-ink)]">
                                  Coming soon
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {tab === "workspace" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink)]">Onboarding preferences</div>
                    <p className="mt-0.5 text-xs text-[var(--muted-ink)]">Re-run the initial setup flow to change your starting defaults.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      writePrefs({ ...prefs, onboardingDone: false });
                      onClose();
                      router.push("/onboarding");
                    }}
                    className="dash-btn dash-btn-secondary py-1.5 text-xs"
                  >
                    Re-open onboarding
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink)]">Reset demo data</div>
                    <p className="mt-0.5 text-xs text-[var(--muted-ink)]">Restore the seeded 12 Bandra dentist demo leads. Replaces your current active run.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm("Restore the seeded Bandra demo data? This replaces your current active run.")) return;
                      pipe.resetDemo();
                      toast.success("Demo data restored");
                    }}
                    className="dash-btn dash-btn-secondary py-1.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset demo
                  </button>
                </div>
              </div>
            )}

            {tab === "help" && (
              <div className="space-y-2.5">
                {[
                  { href: "/contact", label: "Help Center & Support", desc: "Contact hello@slingif.com for account or billing help.", icon: HelpCircle },
                  { href: "/refund-policy", label: "Refund & Cancellation Policy", desc: "Subscription cancellation and refund terms via Dodo Payments.", icon: Shield },
                  { href: "/terms", label: "Terms of Service", desc: "Rules and Merchant of Record billing terms.", icon: FileText },
                  { href: "/privacy", label: "Privacy Policy", desc: "How account and payment data are handled.", icon: Shield },
                  { href: "/pricing", label: "Public Pricing", desc: "Compare Free, Pro, and Studio plan details.", icon: CreditCard },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className="dash-btn flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4 hover:border-[var(--line-cool)] hover:bg-[var(--pale)]/40"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--blue)] ring-1 ring-[var(--line)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[var(--ink)]">{item.label}</span>
                        <span className="block text-xs text-[var(--muted-ink)]">{item.desc}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

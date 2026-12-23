"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CreditCard, LogOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { SuccessCheck, TextStateSwap } from "@/components/dashboard/motion";
import { SettingsSkeleton } from "@/components/dashboard/skeletons";
import { useAuth, useClerk } from "@clerk/nextjs";
import { CURRENCY_OPTIONS, currencyExample, type OfferCurrency } from "@/lib/currency";
import { readPrefs, signOutToHome, writePrefs, type Prefs } from "@/lib/session";
import { useWorkspaceReady } from "@/components/AccountScope";

export default function SettingsPage() {
  const p = usePipeline();
  const router = useRouter();
  const { signOut } = useClerk();
  const { isLoaded, userId } = useAuth();
  const workspaceReady = useWorkspaceReady();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isLoaded || !userId || !workspaceReady) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only available after mount
    setPrefs(readPrefs());
  }, [isLoaded, userId, workspaceReady]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!prefs) return <SettingsSkeleton />;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!prefs) return;
    writePrefs(prefs);
    setSaveState("saved");
    toast.success("Settings saved");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSaveState("idle"), 2400);
  }

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Account"
        title="Settings"
        subtitle="Defaults for targeting, offer pricing, and outreach language. Saved to your account."
      />

      {/* Subscription shortcut card */}
      <section className="dash-card dash-card-interactive flex max-w-3xl flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--pale)] text-[var(--blue)]">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-base text-[var(--ink)]">Subscription &amp; billing</h2>
            <p className="mt-0.5 text-xs leading-[1.5] text-[var(--muted-ink)]">
              Manage your Free, Pro, or Studio plan, renewal dates, invoices, and payment method.
            </p>
          </div>
        </div>
        <Link href="/app/settings/billing" className="dash-btn dash-btn-secondary">
          Open billing
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      <form className="max-w-3xl space-y-5" onSubmit={handleSave}>
        {/* Account & contact */}
        <section className="dash-card p-5">
          <h2 className="font-display text-base text-[var(--ink)]">Profile &amp; contact</h2>
          <p className="mt-0.5 text-xs text-[var(--muted-ink)]">Used in your outreach drafts and client pitch sign-offs.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pref-name" className="dash-label">Name</label>
              <input
                id="pref-name"
                name="name"
                autoComplete="name"
                className="dash-input"
                value={prefs.name}
                onChange={(e) => setPrefs({ ...prefs, name: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="pref-email" className="dash-label">Email</label>
              <input
                id="pref-email"
                name="email"
                type="email"
                autoComplete="email"
                className="dash-input"
                value={prefs.email}
                onChange={(e) => setPrefs({ ...prefs, email: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pref-whatsapp" className="dash-label">WhatsApp number</label>
              <input
                id="pref-whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                className="dash-input"
                value={prefs.whatsapp}
                onChange={(e) => setPrefs({ ...prefs, whatsapp: e.target.value })}
              />
            </div>
          </div>
        </section>

        {/* Targeting defaults */}
        <section className="dash-card p-5">
          <h2 className="font-display text-base text-[var(--ink)]">Default targeting</h2>
          <p className="mt-0.5 text-xs text-[var(--muted-ink)]">Pre-fills new scrapes so you can start faster.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pref-niche" className="dash-label">Default niche</label>
              <input
                id="pref-niche"
                name="niche"
                placeholder="Dentist"
                className="dash-input"
                value={prefs.niches[0] ?? ""}
                onChange={(e) => setPrefs({ ...prefs, niches: [e.target.value] })}
              />
            </div>
            <div>
              <label htmlFor="pref-city" className="dash-label">Default city</label>
              <input
                id="pref-city"
                name="city"
                placeholder="Bandra, Mumbai"
                className="dash-input"
                value={prefs.city}
                onChange={(e) => setPrefs({ ...prefs, city: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="pref-count" className="dash-label">Leads per search</label>
              <input
                id="pref-count"
                name="count"
                type="number"
                inputMode="numeric"
                min={1}
                max={50}
                className="dash-input tabular-nums"
                value={prefs.count}
                onChange={(e) => setPrefs({ ...prefs, count: Number(e.target.value) })}
              />
            </div>
          </div>
        </section>

        {/* Offer & outreach */}
        <section className="dash-card p-5">
          <h2 className="font-display text-base text-[var(--ink)]">Offer &amp; outreach defaults</h2>
          <p className="mt-0.5 text-xs text-[var(--muted-ink)]">
            This is the fee you pitch to local business clients. Separate from your Slingif subscription.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pref-currency" className="dash-label">Offer currency</label>
              <select
                id="pref-currency"
                name="offerCurrency"
                className="dash-input"
                value={prefs.offerCurrency}
                onChange={(e) => setPrefs({ ...prefs, offerCurrency: e.target.value as OfferCurrency })}
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pref-offer-price" className="dash-label">Default offer price</label>
              <input
                id="pref-offer-price"
                name="offerPrice"
                type="number"
                inputMode="decimal"
                min={0}
                placeholder={`Optional (e.g. ${currencyExample(prefs.offerCurrency)})`}
                className="dash-input tabular-nums"
                value={prefs.offerPrice > 0 ? prefs.offerPrice : ""}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  const parsed = raw === "" ? 0 : Math.max(0, Number(raw) || 0);
                  setPrefs({ ...prefs, offerPrice: parsed });
                }}
              />
            </div>
            <div>
              <label htmlFor="pref-daily-limit" className="dash-label">Daily outreach limit</label>
              <input
                id="pref-daily-limit"
                name="dailyLimit"
                type="number"
                inputMode="numeric"
                min={1}
                className="dash-input tabular-nums"
                value={prefs.dailyLimit}
                onChange={(e) => setPrefs({ ...prefs, dailyLimit: Number(e.target.value) })}
              />
            </div>
            <div>
              <label htmlFor="pref-language" className="dash-label">Outreach language</label>
              <select
                id="pref-language"
                name="language"
                className="dash-input"
                value={prefs.language}
                onChange={(e) => setPrefs({ ...prefs, language: e.target.value as Prefs["language"] })}
              >
                <option value="hinglish">Hinglish</option>
                <option value="english">English</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pref-platform" className="dash-label">Builder platform</label>
              <select
                id="pref-platform"
                name="platform"
                className="dash-input"
                value={prefs.platform}
                onChange={(e) => setPrefs({ ...prefs, platform: e.target.value })}
              >
                <option value="lovable">Lovable</option>
                <option value="bolt">Bolt.new</option>
                <option value="claude-code">Claude Code</option>
                <option value="codex">Codex</option>
              </select>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-[var(--line)] pt-4">
            <button type="submit" className="dash-btn dash-btn-primary">
              {saveState === "saved" ? <SuccessCheck show className="h-4 w-4 text-white" strokeWidth={2.6} /> : null}
              <TextStateSwap text={saveState === "saved" ? "Changes saved" : "Save changes"} />
            </button>
          </div>
        </section>
      </form>

      {/* Secondary workspace actions */}
      <section className="dash-card max-w-3xl p-5">
        <h2 className="font-display text-base text-[var(--ink)]">Workspace actions</h2>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <button
            type="button"
            className="dash-btn dash-btn-secondary"
            onClick={() => {
              writePrefs({ ...prefs, onboardingDone: false });
              router.push("/onboarding");
            }}
          >
            Edit onboarding preferences
          </button>
          <button
            type="button"
            className="dash-btn dash-btn-secondary"
            onClick={() => {
              if (!window.confirm("Restore the seeded Bandra demo data? This replaces your current active run.")) return;
              p.resetDemo();
              toast.success("Demo data restored");
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset demo data
          </button>
          <button
            type="button"
            className="dash-btn dash-btn-secondary text-[#991b1b] hover:border-[#fecaca] hover:bg-[#fef2f2]"
            onClick={() => {
              void signOutToHome(signOut);
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
}

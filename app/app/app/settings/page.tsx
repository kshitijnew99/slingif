"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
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

  useEffect(() => {
    if (!isLoaded || !userId || !workspaceReady) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only available after mount
    setPrefs(readPrefs());
  }, [isLoaded, userId, workspaceReady]);

  if (!prefs) return <p className="text-sm text-[var(--muted-ink)]">Loading settings…</p>;

  return (
    <div>
      <PageHead title="Settings" subtitle="Defaults for targeting, offer, and language. Saved to your account." />
      <div className="mb-4 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--line)] bg-white p-4">
        <div>
          <div className="text-sm font-semibold text-[var(--ink)]">Subscription &amp; billing</div>
          <p className="text-xs text-[var(--muted-ink)]">Manage your Free, Pro, or Studio plan, renewals, invoices, and payment method.</p>
        </div>
        <Link href="/app/settings/billing" className="rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90">
          Open billing →
        </Link>
      </div>
      <form
        className="max-w-xl space-y-3 rounded-[16px] border border-[var(--line)] bg-white p-4"
        onSubmit={(e) => {
          e.preventDefault();
          writePrefs(prefs);
          toast.success("Settings saved");
        }}
      >
        <label className="block text-sm font-semibold">Name<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.name} onChange={(e) => setPrefs({ ...prefs, name: e.target.value })} /></label>
        <label className="block text-sm font-semibold">Email<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.email} onChange={(e) => setPrefs({ ...prefs, email: e.target.value })} /></label>
        <label className="block text-sm font-semibold">WhatsApp<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.whatsapp} onChange={(e) => setPrefs({ ...prefs, whatsapp: e.target.value })} /></label>
        <label className="block text-sm font-semibold">Default niche<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.niches[0] ?? ""} onChange={(e) => setPrefs({ ...prefs, niches: [e.target.value] })} /></label>
        <label className="block text-sm font-semibold">Default city<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.city} onChange={(e) => setPrefs({ ...prefs, city: e.target.value })} /></label>
        <label className="block text-sm font-semibold">Count<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" value={prefs.count} onChange={(e) => setPrefs({ ...prefs, count: Number(e.target.value) })} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Offer currency
            <select
              className="mt-1 w-full rounded-xl border border-[var(--line-cool)] bg-white px-3 py-2"
              value={prefs.offerCurrency}
              onChange={(e) => setPrefs({ ...prefs, offerCurrency: e.target.value as OfferCurrency })}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Default offer price
            <input
              className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
              type="number"
              min={0}
              placeholder={`Optional (e.g. ${currencyExample(prefs.offerCurrency)})`}
              value={prefs.offerPrice > 0 ? prefs.offerPrice : ""}
              onChange={(e) => {
                const raw = e.target.value.trim();
                const parsed = raw === "" ? 0 : Math.max(0, Number(raw) || 0);
                setPrefs({ ...prefs, offerPrice: parsed });
              }}
            />
          </label>
        </div>
        <label className="block text-sm font-semibold">Daily limit<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" value={prefs.dailyLimit} onChange={(e) => setPrefs({ ...prefs, dailyLimit: Number(e.target.value) })} /></label>
        <label className="block text-sm font-semibold">
          Language
          <select className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.language} onChange={(e) => setPrefs({ ...prefs, language: e.target.value as Prefs["language"] })}>
            <option value="hinglish">Hinglish</option>
            <option value="english">English</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Builder platform
          <select className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.platform} onChange={(e) => setPrefs({ ...prefs, platform: e.target.value })}>
            <option value="lovable">Lovable</option>
            <option value="bolt">Bolt.new</option>
            <option value="claude-code">Claude Code</option>
            <option value="codex">Codex</option>
          </select>
        </label>
        <button type="submit" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">Save</button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => { writePrefs({ ...prefs, onboardingDone: false }); router.push("/onboarding"); }}>
          Edit onboarding preferences
        </button>
        <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => { p.resetDemo(); toast.success("Demo data restored"); }}>
          Reset demo data
        </button>
        <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => { void signOutToHome(signOut); }}>
          Sign out
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { clearSession, readPrefs, writePrefs, type Prefs } from "@/lib/session";

export default function SettingsPage() {
  const p = usePipeline();
  const router = useRouter();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [keys, setKeys] = useState<{ apify: boolean; pagespeed: boolean } | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only available after mount
    setPrefs(readPrefs());
    fetch("/api/keys-status")
      .then((r) => r.json())
      .then(setKeys)
      .catch(() => setKeys({ apify: false, pagespeed: false }));
  }, []);

  if (!prefs) return <p className="text-sm text-[var(--muted-ink)]">Loading settings…</p>;

  return (
    <div>
      <PageHead title="Settings" subtitle="Defaults for targeting, offer, and language. Stored in this browser." />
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
        <label className="block text-sm font-semibold">Offer price ₹<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" value={prefs.offerPrice} onChange={(e) => setPrefs({ ...prefs, offerPrice: Number(e.target.value) })} /></label>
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
        <p className="text-sm">Apify key: {keys ? (keys.apify ? "configured" : "not configured") : "checking…"}</p>
        <p className="text-sm">PageSpeed key: {keys ? (keys.pagespeed ? "configured" : "not configured") : "checking…"}</p>
        <button type="submit" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">Save</button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => { writePrefs({ ...prefs, onboardingDone: false }); router.push("/onboarding"); }}>
          Edit onboarding preferences
        </button>
        <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => { p.resetDemo(); toast.success("Demo data restored"); }}>
          Reset demo data
        </button>
        <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => { clearSession(); router.push("/login"); }}>
          Sign out
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DEFAULT_PREFS, readPrefs, readSession, writePrefs, type Prefs } from "@/lib/session";
import { ScrapeArt } from "@/components/illustrations/Illustrations";
import { BrandLockup } from "@/components/marketing/BrandLockup";
import { brand } from "@/lib/brand";

const NICHES = ["Dentist", "Salon", "Clinic", "Spa", "Gym", "Restaurant", "Cafe", "Lawyer", "Doctor", "Coaching"];
const CITIES = ["Bandra, Mumbai", "Andheri, Mumbai", "Indiranagar, Bengaluru", "Koramangala, Bengaluru"];

export function OnboardingFlow() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    // TODO(real-auth): guard uses the local demo session only.
    if (!readSession()) {
      router.replace("/login");
      return;
    }
    const current = readPrefs();
    if (current.onboardingDone) {
      router.replace("/app");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- onboarding prefs load from localStorage after mount
    setPrefs(current);
    setReady(true);
  }, [router]);

  function finish(skipped: boolean) {
    writePrefs({ ...prefs, onboardingDone: true });
    if (skipped) router.push("/app");
    else router.push("/app/scrape");
  }

  if (!ready) return <div className="p-8 text-sm text-[var(--muted-ink)]">Loading…</div>;

  return (
    <div
      className="min-h-screen bg-[var(--canvas)] bg-cover bg-center px-4 py-6"
      style={{ backgroundImage: `linear-gradient(rgba(247,247,247,0.78), rgba(247,247,247,0.78)), url(${brand.cloudBand})` }}
    >
      <div className="mx-auto flex max-w-[640px] items-center justify-between">
        <Link href="/" className="font-display text-lg text-[var(--ink)]"><BrandLockup /></Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-mono text-xs">Step {step} of 3</span>
          <button type="button" className="font-semibold text-[var(--blue)]" onClick={() => finish(true)}>Skip</button>
        </div>
      </div>
      <div className="mx-auto mt-4 flex max-w-[640px] gap-2">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-[var(--blue)]" : "bg-[var(--pale)]"}`} />
        ))}
      </div>
      <div className="mx-auto mt-6 max-w-[640px] rounded-[24px] border border-[var(--line)] bg-white p-6">
        <div className="mb-4 rounded-[20px] bg-[linear-gradient(180deg,var(--sky-from),var(--pale))] p-3">
          <ScrapeArt className="mx-auto h-28" />
        </div>
        {step === 1 && (
          <div>
            <h1 className="font-display text-3xl text-[var(--ink)]">Who do you want to reach?</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {NICHES.map((n) => {
                const on = prefs.niches.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, niches: on ? p.niches.filter((x) => x !== n) : [...p.niches, n] }))}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? "border border-[var(--blue)] bg-[var(--pale)] text-[var(--blue)]" : "bg-[var(--cream)]"}`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
            <label className="mt-4 block text-sm font-semibold">
              City
              <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.city} onChange={(e) => setPrefs({ ...prefs, city: e.target.value })} />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {CITIES.map((c) => (
                <button key={c} type="button" className="rounded-full bg-[var(--cream)] px-3 py-1 text-xs font-semibold" onClick={() => setPrefs({ ...prefs, city: c })}>
                  {c}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-sm font-semibold">
              Lead count
              <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" min={1} max={50} value={prefs.count} onChange={(e) => setPrefs({ ...prefs, count: Number(e.target.value) })} />
            </label>
            <p className="mt-3 text-sm text-[var(--body)]">
              You will review about {prefs.count} {prefs.niches[0] ?? "local"} prospects in {prefs.city || "your city"}.
            </p>
          </div>
        )}
        {step === 2 && (
          <div>
            <h1 className="font-display text-3xl text-[var(--ink)]">Set up your sending</h1>
            <label className="mt-4 block text-sm font-semibold">Your name<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.name} onChange={(e) => setPrefs({ ...prefs, name: e.target.value })} /></label>
            <label className="mt-3 block text-sm font-semibold">WhatsApp number<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={prefs.whatsapp} onChange={(e) => setPrefs({ ...prefs, whatsapp: e.target.value })} /></label>
            <label className="mt-3 block text-sm font-semibold">Default website offer (₹)<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" value={prefs.offerPrice} onChange={(e) => setPrefs({ ...prefs, offerPrice: Number(e.target.value) })} /></label>
            <div className="mt-3 flex gap-2">
              {(["hinglish", "english"] as const).map((lang) => (
                <button key={lang} type="button" className={`rounded-full px-3 py-1 text-sm font-semibold ${prefs.language === lang ? "bg-[var(--pale)] text-[var(--blue)]" : "bg-[var(--cream)]"}`} onClick={() => setPrefs({ ...prefs, language: lang })}>
                  {lang === "hinglish" ? "Hinglish" : "English"}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[5, 10, 20].map((n) => (
                <button key={n} type="button" className={`rounded-2xl border px-3 py-3 text-sm font-semibold ${prefs.dailyLimit === n ? "border-[var(--blue)] bg-[var(--pale)] text-[var(--blue)]" : "border-[var(--line)]"}`} onClick={() => setPrefs({ ...prefs, dailyLimit: n })}>
                  {n} / day
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-[var(--muted-ink)]">Apify and PageSpeed keys are optional. Demo mode works without them.</p>
          </div>
        )}
        {step === 3 && (
          <div>
            <h1 className="font-display text-3xl text-[var(--ink)]">Review your launch loop</h1>
            <ul className="mt-4 space-y-2 text-sm text-[var(--body)]">
              <li>Target: {prefs.niches.join(", ") || "Any"} in {prefs.city}</li>
              <li>Top prospects are queued after the first scrape.</li>
              <li>Day 0: first message</li>
              <li>Day 3: follow-up</li>
              <li>Daily limit: {prefs.dailyLimit}</li>
            </ul>
          </div>
        )}
        <div className="mt-6 flex justify-between">
          <button type="button" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
            Back
          </button>
          {step < 3 ? (
            <button type="button" className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white" onClick={() => { writePrefs(prefs); setStep((s) => s + 1); }}>
              Continue
            </button>
          ) : (
            <button type="button" className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white" onClick={() => finish(false)}>
              Launch workspace →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

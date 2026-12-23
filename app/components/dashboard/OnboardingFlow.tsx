"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useWorkspaceReady } from "@/components/AccountScope";
import {
  CURRENCY_OPTIONS,
  currencyExample,
  defaultCurrencyForLanguage,
  formatOfferPrice,
  type OfferCurrency,
} from "@/lib/currency";
import { DEFAULT_PREFS, readPrefs, writePrefs, type Prefs } from "@/lib/session";
import { NICHES } from "@/lib/niches";
import { BrandLockup } from "@/components/marketing/BrandLockup";

const STEP_ART = [
  { src: "/brand/onboarding-reach.jpg", alt: "A clay figure marking local shops on a map" },
  { src: "/brand/onboarding-send.jpg", alt: "A clay figure reviewing shops beside a phone" },
  { src: "/brand/onboarding-launch.jpg", alt: "A clay figure following a path through shops, a checklist, and a launch" },
] as const;

function digitsOnly(value: string) {
  return value.replace(/\D/g, "").replace(/^0+/, "");
}

function hasLetter(value: string) {
  return /[A-Za-z]/.test(value);
}

export function OnboardingFlow() {
  const router = useRouter();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const workspaceReady = useWorkspaceReady();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [prefs, setPrefs] = useState<Prefs>({
    ...DEFAULT_PREFS,
    niches: [],
    city: "",
    count: 0,
    name: "",
    whatsapp: "",
    offerPrice: 0,
  });
  const [cityText, setCityText] = useState("");
  const [countText, setCountText] = useState("");
  const [offerText, setOfferText] = useState("");
  const [currencyTouched, setCurrencyTouched] = useState(false);
  const [languageChoice, setLanguageChoice] = useState<"" | Prefs["language"]>("");
  const [nicheChoice, setNicheChoice] = useState("");
  const [customNiche, setCustomNiche] = useState("");
  const [formError, setFormError] = useState("");
  const [countWarning, setCountWarning] = useState("");
  const [whatsappWarning, setWhatsappWarning] = useState("");
  const [offerWarning, setOfferWarning] = useState("");

  useEffect(() => {
    if (!isLoaded || !workspaceReady) return;
    if (!isSignedIn) {
      router.replace("/login");
      return;
    }
    const current = readPrefs();
    if (current.onboardingDone) {
      router.replace("/app");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- onboarding prefs load from localStorage after mount
    setPrefs({
      ...current,
      niches: [],
      city: "",
      count: 0,
      name: "",
      whatsapp: "",
      offerPrice: 0,
    });
    setCityText("");
    setCountText("");
    setOfferText("");
    setLanguageChoice("");
    setNicheChoice("");
    setCustomNiche("");
    setCountWarning("");
    setWhatsappWarning("");
    setOfferWarning("");
    setReady(true);
  }, [router, isLoaded, isSignedIn, userId, workspaceReady]);

  function stepOneReady() {
    const niche = nicheChoice === "Other" ? customNiche.trim() : (prefs.niches[0] ?? "");
    return cityText.trim() !== "" && Number(countText) >= 1 && niche !== "";
  }

  function stepTwoReady() {
    return prefs.name.trim() !== "" && languageChoice !== "";
  }

  function finish() {
    if (!stepOneReady() || !stepTwoReady()) {
      setFormError("Fill the required fields before launching.");
      return;
    }
    writePrefs({
      ...prefs,
      niches: [nicheChoice === "Other" ? customNiche.trim() : (prefs.niches[0] ?? "")],
      city: cityText.trim(),
      count: Number(countText) || prefs.count,
      name: prefs.name.trim(),
      whatsapp: prefs.whatsapp,
      offerPrice: offerText === "" ? 0 : Number(offerText),
      offerCurrency: prefs.offerCurrency,
      language: languageChoice || prefs.language,
      onboardingDone: true,
      applyOnboardingTarget: true,
    });
    router.push("/app/scrape");
  }

  function goNext() {
    if (step === 1 && !stepOneReady()) {
      setFormError("City, lead count, and niche are required.");
      return;
    }
    if (step === 2 && !stepTwoReady()) {
      setFormError("Your name and language are required.");
      return;
    }
    setFormError("");
    const niches = nicheChoice === "Other" ? [customNiche.trim()] : prefs.niches;
    if (nicheChoice === "Other") setPrefs((current) => ({ ...current, niches }));
    writePrefs({ ...prefs, niches, city: cityText.trim(), name: prefs.name.trim(), language: languageChoice || prefs.language });
    setStep((s) => s + 1);
  }

  if (!ready) return <div className="onboarding-flow onboarding-loading p-8">Loading…</div>;

  return (
    <div
      className="onboarding-flow min-h-screen bg-[var(--canvas)] px-4 py-6"
    >
      <div className="mx-auto flex max-w-[760px] items-center justify-between">
        <Link href="/" className="onboarding-brand"><BrandLockup /></Link>
        <div className="flex items-center gap-3">
          <span className="onboarding-step">Step {step} of 3</span>
        </div>
      </div>
      <div className="mx-auto mt-4 flex max-w-[760px] gap-2">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-[var(--blue)]" : "bg-[var(--pale)]"}`} />
        ))}
      </div>
      <div className="mx-auto mt-6 max-w-[760px] rounded-[24px] border border-[var(--line)] bg-white p-6">
        <div className="mb-4 overflow-hidden rounded-[20px] bg-[linear-gradient(180deg,var(--sky-from),var(--pale))]">
          <img
            src={STEP_ART[step - 1].src}
            alt={STEP_ART[step - 1].alt}
            width={1024}
            height={682}
            className="aspect-[3/2] h-auto w-full object-contain"
          />
        </div>
        {step === 1 && (
          <div>
            <h1>Who do you want to reach?</h1>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-locality">City <span className="onboarding-required" aria-hidden="true">*</span></label>
              <input
                id="onboarding-locality"
                className="onboarding-input w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
                name="onboarding-locality"
                autoComplete="off"
                placeholder="City"
                required
                value={cityText}
                onChange={(e) => {
                  setCityText(e.target.value);
                  setPrefs({ ...prefs, city: e.target.value });
                }}
              />
            </div>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-count">Lead count <span className="onboarding-required" aria-hidden="true">*</span></label>
              <div>
                <input
                  id="onboarding-count"
                  className="onboarding-input w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
                  inputMode="numeric"
                  autoComplete="off"
                  name="onboarding-count"
                  placeholder="Lead count"
                  required
                  max={25}
                  value={countText}
                  onChange={(e) => {
                    const next = digitsOnly(e.target.value).slice(0, 2);
                    if (next !== "" && Number(next) > 25) {
                      setCountText("25");
                      setCountWarning("Lead count cannot be more than 25.");
                      setPrefs({ ...prefs, count: 25 });
                      return;
                    }
                    setCountWarning("");
                    setCountText(next);
                    setPrefs({ ...prefs, count: next === "" ? 0 : Number(next) });
                  }}
                />
                {countWarning ? <p className="onboarding-error" role="alert">{countWarning}</p> : null}
              </div>
            </div>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-niche">Niche <span className="onboarding-required" aria-hidden="true">*</span></label>
              <div>
                <select
                  id="onboarding-niche"
                  className="onboarding-input onboarding-select w-full rounded-xl border border-[var(--line-cool)] bg-white px-3 py-2"
                  required
                  value={nicheChoice}
                  onChange={(e) => {
                    const next = e.target.value;
                    setNicheChoice(next);
                    if (next === "Other") setPrefs({ ...prefs, niches: customNiche.trim() ? [customNiche.trim()] : [] });
                    else setPrefs({ ...prefs, niches: next ? [next] : [] });
                  }}
                >
                  <option value="">Select a niche</option>
                  {NICHES.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {nicheChoice === "Other" ? (
                  <input
                    id="onboarding-niche-other"
                    className="onboarding-input mt-2 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
                    name="onboarding-niche-other"
                    autoComplete="off"
                    placeholder="Write your niche"
                    required
                    value={customNiche}
                    onChange={(e) => {
                      setCustomNiche(e.target.value);
                      setPrefs({ ...prefs, niches: e.target.value.trim() ? [e.target.value] : [] });
                    }}
                  />
                ) : null}
              </div>
            </div>
            <p className="onboarding-copy mt-3">
              {countText
                ? `You will review about ${countText} ${(nicheChoice === "Other" ? customNiche.trim() : prefs.niches[0]) || "local"} prospects in ${cityText || "your city"}.`
                : "Enter how many prospects you want to review."}
            </p>
          </div>
        )}
        {step === 2 && (
          <div>
            <h1>Set up your sending</h1>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-name">Your name <span className="onboarding-required" aria-hidden="true">*</span></label>
              <input id="onboarding-name" className="onboarding-input w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" name="onboarding-name" autoComplete="off" placeholder="Your name" required value={prefs.name} onChange={(e) => setPrefs({ ...prefs, name: e.target.value })} />
            </div>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-whatsapp">WhatsApp number <span className="onboarding-optional">Optional</span></label>
              <div>
                <input
                  id="onboarding-whatsapp"
                  className="onboarding-input w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
                  name="onboarding-whatsapp"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="WhatsApp number"
                  value={prefs.whatsapp}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setWhatsappWarning(hasLetter(raw) ? "WhatsApp number accepts numbers only." : "");
                    setPrefs({ ...prefs, whatsapp: raw.replace(/\D/g, "").slice(0, 15) });
                  }}
                />
                {whatsappWarning ? <p className="onboarding-error" role="alert">{whatsappWarning}</p> : null}
              </div>
            </div>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-language">Language <span className="onboarding-required" aria-hidden="true">*</span></label>
              <select
                id="onboarding-language"
                className="onboarding-input onboarding-select w-full rounded-xl border border-[var(--line-cool)] bg-white px-3 py-2"
                required
                value={languageChoice}
                onChange={(e) => {
                  const next = e.target.value as "" | Prefs["language"];
                  setLanguageChoice(next);
                  if (next) {
                    setPrefs((cur) => ({
                      ...cur,
                      language: next,
                      offerCurrency: currencyTouched ? cur.offerCurrency : defaultCurrencyForLanguage(next),
                    }));
                  }
                }}
              >
                <option value="">Select a language</option>
                <option value="hinglish">Hinglish (India)</option>
                <option value="english">English (Global)</option>
              </select>
            </div>
            <div className="onboarding-row">
              <label className="onboarding-label" htmlFor="onboarding-offer">Default website offer <span className="onboarding-optional">Optional</span></label>
              <div>
                <div className="grid grid-cols-[140px_1fr] gap-2">
                  <select
                    id="onboarding-currency"
                    aria-label="Offer currency"
                    className="onboarding-input onboarding-select rounded-xl border border-[var(--line-cool)] bg-white px-3 py-2"
                    value={prefs.offerCurrency}
                    onChange={(e) => {
                      setCurrencyTouched(true);
                      setPrefs({ ...prefs, offerCurrency: e.target.value as OfferCurrency });
                    }}
                  >
                    {CURRENCY_OPTIONS.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <input
                    id="onboarding-offer"
                    className="onboarding-input w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
                    inputMode="numeric"
                    autoComplete="off"
                    name="onboarding-offer"
                    placeholder={`Leave blank or e.g. ${currencyExample(prefs.offerCurrency)}`}
                    value={offerText}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setOfferWarning(hasLetter(raw) ? "Default website offer accepts numbers only." : "");
                      const next = digitsOnly(raw).slice(0, 8);
                      setOfferText(next);
                      setPrefs({ ...prefs, offerPrice: next === "" ? 0 : Number(next) });
                    }}
                  />
                </div>
                {offerWarning ? <p className="onboarding-error" role="alert">{offerWarning}</p> : null}
              </div>
            </div>
            <p className="onboarding-note mt-3">PageSpeed keys are optional. Demo mode works without them.</p>
          </div>
        )}
        {step === 3 && (
          <div>
            <h1>Review your launch loop</h1>
            <ul className="onboarding-copy mt-4 space-y-2">
              <li>Target: {(nicheChoice === "Other" ? customNiche.trim() : prefs.niches[0]) || "Any"} in {cityText || "your city"}</li>
              <li>Lead count: {countText || "Not set"}</li>
              <li>Offer: {formatOfferPrice(offerText ? Number(offerText) : 0, prefs.offerCurrency) ?? "Not set (price-free drafts)"}</li>
              <li>Language: {languageChoice === "hinglish" ? "Hinglish" : languageChoice === "english" ? "English" : "Not set"}</li>
              <li>Top prospects are queued after the first scrape.</li>
              <li>Day 0: first message</li>
              <li>Day 3: follow-up</li>
            </ul>
          </div>
        )}
        {formError ? <p className="onboarding-error" role="alert">{formError}</p> : null}
        <div className="mt-6 flex justify-between">
          <button type="button" className="onboarding-btn border border-[var(--line-cool)] bg-white text-[#171717] disabled:opacity-50" disabled={step === 1} onClick={() => { setFormError(""); setStep((s) => s - 1); }}>
            Back
          </button>
          {step < 3 ? (
            <button type="button" className="onboarding-btn bg-[var(--ink)] text-white" onClick={goNext}>
              Continue
            </button>
          ) : (
            <button type="button" className="onboarding-btn bg-[var(--ink)] text-white" onClick={finish}>
              Launch workspace →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

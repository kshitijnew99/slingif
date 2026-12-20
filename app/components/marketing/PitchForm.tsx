"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { pitchFromFields } from "@/lib/outreach";

export function PitchForm() {
  const t = useTranslations("toolsPage.pitch");
  const [name, setName] = useState("Smile Studio Dental Clinic");
  const [rating, setRating] = useState(4.7);
  const [reviews, setReviews] = useState(142);
  const [gap, setGap] = useState("142 reviews, zero web presence.");
  const [language, setLanguage] = useState<"hinglish" | "english">("hinglish");
  const text = useMemo(() => pitchFromFields({ name, rating, reviews, gap, language }), [name, rating, reviews, gap, language]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-[20px] border border-[var(--line)] bg-white p-5">
        <label className="block text-sm font-semibold">{t("nameLabel")}<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="mt-3 block text-sm font-semibold">{t("ratingLabel")}<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" step="0.1" value={rating} onChange={(e) => setRating(Number(e.target.value))} /></label>
        <label className="mt-3 block text-sm font-semibold">{t("reviewsLabel")}<input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" value={reviews} onChange={(e) => setReviews(Number(e.target.value))} /></label>
        <label className="mt-3 block text-sm font-semibold">{t("gapLabel")}<textarea className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={gap} onChange={(e) => setGap(e.target.value)} /></label>
        <div className="mt-3 flex gap-2">
          <button type="button" className={`rounded-full px-3 py-1 text-sm font-semibold ${language === "hinglish" ? "bg-[var(--pale)] text-[var(--blue)]" : "bg-[var(--cream)]"}`} onClick={() => setLanguage("hinglish")}>{t("hinglish")}</button>
          <button type="button" className={`rounded-full px-3 py-1 text-sm font-semibold ${language === "english" ? "bg-[var(--pale)] text-[var(--blue)]" : "bg-[var(--cream)]"}`} onClick={() => setLanguage("english")}>{t("english")}</button>
        </div>
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-white p-5">
        <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--body)]">{text}</pre>
        <button
          type="button"
          className="mt-4 rounded-full border border-[var(--line-cool)] px-4 py-2 text-sm font-semibold"
          onClick={() => {
            navigator.clipboard.writeText(text);
            toast.success(t("copied"));
          }}
        >
          {t("copy")}
        </button>
        <div>
          <Link href="/signup" className="mt-4 inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
            {t("startFree")}
          </Link>
        </div>
      </div>
    </div>
  );
}

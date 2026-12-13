"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { estimateLostRevenuePerMonth } from "@/lib/revenue";

const NICHES = ["Dentist", "Salon", "Clinic", "Spa", "Gym", "Restaurant", "Cafe", "Lawyer", "Doctor", "Coaching"];

export function CalculatorForm() {
  const [reviews, setReviews] = useState(80);
  const [hasWebsite, setHasWebsite] = useState(false);
  const [niche, setNiche] = useState("Dentist");
  const value = useMemo(() => estimateLostRevenuePerMonth(reviews, hasWebsite), [reviews, hasWebsite]);

  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-white p-5">
      <label className="block text-sm font-semibold text-[var(--ink)]">
        Reviews
        <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" min={0} value={reviews} onChange={(e) => setReviews(Number(e.target.value))} />
      </label>
      <label className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <input type="checkbox" checked={hasWebsite} onChange={(e) => setHasWebsite(e.target.checked)} />
        Has a website
      </label>
      <label className="mt-4 block text-sm font-semibold text-[var(--ink)]">
        Niche
        <select className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={niche} onChange={(e) => setNiche(e.target.value)}>
          {NICHES.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <p className="mt-2 text-xs text-[var(--muted-ink)]">Niche is recorded for your note. The estimate uses reviews and whether a website exists, the same way a live audit does.</p>
      <div className="mt-5 rounded-2xl bg-[var(--pale)] p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-ink)]">Estimated ₹ / month · {niche}</div>
        <div className="font-display text-4xl text-[var(--ink)]">₹{value.toLocaleString("en-IN")}</div>
        <p className="mt-2 text-sm text-[var(--body)]">Sales estimate, not measured revenue.</p>
      </div>
      <Link href="/signup" className="mt-4 inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
        Start Free →
      </Link>
    </div>
  );
}

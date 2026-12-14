"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Globe, Home, ListOrdered, MessageCircle, PanelsTopLeft, Search } from "lucide-react";
import "@/lib/transitions/ui-generation.css";
import "@/lib/transitions/text-image-generation.css";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import type { Lead, AuditResult } from "@/lib/types";
import { BrandLockup } from "@/components/marketing/BrandLockup";

const TABS = [
  { id: "Home", icon: Home },
  { id: "Scrape", icon: Search },
  { id: "Audit & Rank", icon: ListOrdered },
  { id: "Build", icon: PanelsTopLeft },
  { id: "Outreach", icon: MessageCircle },
] as const;

type TabId = (typeof TABS)[number]["id"];

const TAB_COPY: Record<TabId, string> = {
  Home: "Sample Bandra dentist run, ranked by who is worth the work.",
  Scrape: "Local dentists found for Bandra, with website status.",
  "Audit & Rank": "Website gaps scored so the strongest prospects rise first.",
  Build: "A demo prompt shaped around the top prospect.",
  Outreach: "A WhatsApp note drafted for the top prospect.",
};

const TAB_ART: Record<TabId, { src: string; alt: string }> = {
  Home: { src: "/brand/preview-home.jpg", alt: "A slingshot, magnifying glass, map, and binoculars used to find local businesses" },
  Scrape: { src: "/brand/preview-find.jpg", alt: "Binoculars looking over local shops" },
  "Audit & Rank": { src: "/brand/preview-rank.jpg", alt: "Shops ranked beside a target and a clock" },
  Build: { src: "/brand/preview-build.jpg", alt: "A slingshot sending a website preview toward a phone and a shop" },
  Outreach: { src: "/brand/preview-outreach.png", alt: "Message bubbles moving through a short outreach sequence" },
};

export function DashboardPreview() {
  const [tab, setTab] = useState<TabId>("Home");
  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const ranked = useMemo(
    () => leads.map((l) => scoreLead(l, audits[l.id])).sort((a, b) => b.score - a.score),
    [leads, audits],
  );
  const top = ranked[0];
  const panelRef = useRef<HTMLDivElement>(null);
  const art = TAB_ART[tab];

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    let run: { cancel: () => void } | undefined;
    let stopped = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void document.fonts.ready.then(async () => {
          if (stopped || !panelRef.current) return;
          const { generate } = await import("@/lib/transitions/ui-generation.js");
          if (stopped || !panelRef.current) return;
          run = generate(panelRef.current, { mode: "skeleton", variant: "ui", duration: 1600, maxParts: 60 });
        });
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => {
      stopped = true;
      observer.disconnect();
      run?.cancel();
    };
  }, []);

  return (
    <div ref={panelRef} className="workspace-preview overflow-hidden rounded-[28px] border border-[#e7eef6] bg-white shadow-[0_24px_60px_rgba(36,64,110,0.12)]">
      <div className="flex min-h-[460px] flex-col md:flex-row">
        <aside className="hidden w-[210px] shrink-0 border-e border-[#eef3f8] bg-[#fbfcfe] p-4 md:flex md:flex-col">
          <div className="px-2 py-1 text-sm font-bold text-[var(--ink)]">
            <BrandLockup markClassName="h-5 w-5" />
          </div>
          <nav className="mt-4 space-y-1" aria-label="Preview sections">
            {TABS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-[13px] font-medium leading-5 tracking-normal ${
                  tab === id ? "bg-[#e8f1ff] text-[#1e1faf]" : "text-[#5c6b7e] hover:bg-[#f3f7fb]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {id}
              </button>
            ))}
          </nav>
          <div className="mt-auto border-t border-[#eceff3] px-2 pt-3">
            <div className="text-xs font-semibold text-[var(--ink)]">Bandra dentists</div>
            <div className="mt-0.5 text-[11px] text-[#7b8796]">Sample workspace · Active</div>
          </div>
        </aside>

        <div className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap gap-3 md:hidden" role="tablist" aria-label="Preview tabs">
            {TABS.map(({ id }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium leading-5 tracking-normal ${tab === id ? "bg-[#e8f1ff] text-[#1e1faf]" : "bg-[#f4f7fb] text-[#5c6b7e]"}`}
              >
                {id}
              </button>
            ))}
          </div>

          <div className="flex items-start justify-between gap-3 border-b border-[#eceff3] pb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[1.65rem] leading-none text-[var(--ink)]">{tab}</h3>
                <span className="preview-badge preview-badge-sample">Sample</span>
              </div>
              <p className="mt-2 text-sm text-[#6b7787]">{TAB_COPY[tab]}</p>
            </div>
            <span className="hidden shrink-0 pt-1 text-xs font-semibold text-[#5c6b7e] sm:inline-flex">
              {leads.length} leads
            </span>
          </div>

          {tab === "Home" && (
            <div>
              <div className="grid grid-cols-3 border-b border-[#eceff3]">
                {[
                  ["Leads found", String(leads.length)],
                  ["Audited", String(Object.keys(audits).length)],
                  ["Top score", String(top?.score ?? 0)],
                ].map(([k, v], index) => (
                  <div key={k} className={`min-w-0 py-3 ${index > 0 ? "border-s border-[#eceff3] ps-4" : "pe-4"}`}>
                    <div className="text-[11px] font-medium text-[#7b8796]">{k}</div>
                    <div className="mt-1 font-display text-xl text-[var(--ink)]">{v}</div>
                  </div>
                ))}
              </div>
              <div className="grid lg:grid-cols-[minmax(0,1fr)_230px]">
                <div className="min-w-0 lg:border-e lg:border-[#eceff3] lg:pe-5">
                  <div className="flex items-center justify-between gap-3 py-3">
                    <div className="text-sm font-semibold text-[var(--ink)]">Sample leads</div>
                    <div className="text-xs font-medium text-[#3f4c5c]">Top {Math.min(3, ranked.length)}</div>
                  </div>
                  <table className="w-full text-start text-sm">
                    <thead>
                      <tr className="border-y border-[#eceff3] text-xs text-[#7b8796]">
                        <th className="py-2 pe-3 text-start font-semibold">Business</th>
                        <th className="px-3 py-2 text-end font-semibold">Score</th>
                        <th className="py-2 ps-3 text-start font-semibold">Website</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ranked.slice(0, 3).map((lead) => (
                        <tr key={lead.id} className="border-b border-[#eceff3]">
                          <td className="min-w-0 py-3 pe-3">
                            <div className="font-semibold text-[var(--ink)]">{lead.name}</div>
                            <div className="text-xs text-[#7b8796]">{lead.city}</div>
                          </td>
                          <td className="px-3 py-3 text-end tabular-nums font-semibold text-[var(--ink)]">{lead.score}</td>
                          <td className="py-3 ps-3">
                            <span className={`preview-badge inline-flex shrink-0 items-center gap-1 ${lead.website ? "preview-badge-site" : "preview-badge-nosite"}`}>
                              <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {lead.website ? "Has site" : "No site"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <aside className="min-w-0 border-t border-[#eceff3] pt-4 lg:border-t-0 lg:ps-5 lg:pt-3">
                  <img src={art.src} alt={art.alt} className="h-36 w-full object-contain" />
                  <div className="mt-3 border-t border-[#eceff3] pt-3 text-xs font-semibold text-[#7b8796]">Top prospect</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--ink)]">{top?.name}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5c6b7e]">{top?.audit.biggestGap}</p>
                  <div className="mt-3 border-t border-[#eceff3] pt-3 text-xs text-[#5c6b7e]">
                    {top?.rating}★ · {top?.reviewsCount} reviews
                  </div>
                </aside>
              </div>
            </div>
          )}

          {tab === "Scrape" && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <ul className="min-w-0 lg:border-e lg:border-[#eceff3] lg:pe-5">
                {leads.slice(0, 6).map((lead) => (
                  <li key={lead.id} className="flex items-center justify-between gap-3 border-b border-[#eceff3] py-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--ink)]">{lead.name}</div>
                      <div className="text-xs text-[#7b8796]">{lead.address}</div>
                    </div>
                    <span className={`preview-badge shrink-0 ${lead.website ? "preview-badge-site" : "preview-badge-nosite"}`}>
                      {lead.website ? "Has site" : "No site"}
                    </span>
                  </li>
                ))}
              </ul>
              <img src={art.src} alt={art.alt} className="mt-4 hidden h-40 w-full object-contain lg:mt-3 lg:block lg:ps-5" />
            </div>
          )}

          {tab === "Audit & Rank" && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <ul className="min-w-0 lg:border-e lg:border-[#eceff3] lg:pe-5">
                {ranked.slice(0, 5).map((lead, index) => (
                  <li key={lead.id} className="border-b border-[#eceff3] py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-5 shrink-0 text-xs font-semibold tabular-nums text-[#7b8796]">{index + 1}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[var(--ink)]">{lead.name}</div>
                          <div className="text-xs text-[#7b8796]">{lead.audit.biggestGap}</div>
                        </div>
                      </div>
                      <span className="shrink-0 text-end text-sm font-semibold tabular-nums text-[var(--ink)]">{lead.score}</span>
                    </div>
                    <div className="mt-2 flex h-1 overflow-hidden bg-[#eef3f8]">
                      <div className="h-full bg-[var(--blue)]" style={{ width: `${lead.score}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <img src="/brand/preview-audit.jpg" alt="A shop with a missing website beside a phone listing" className="mt-4 hidden h-40 w-full object-contain lg:mt-3 lg:block lg:ps-5" />
            </div>
          )}

          {tab === "Build" && top && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_220px]">
              <div className="min-w-0 py-4 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7b8796]">Preview for {top.name}</div>
                <div className="mt-3 border-t border-[#eceff3] pt-3 font-display text-3xl text-[var(--ink)]">Book on WhatsApp</div>
                <p className="mt-2 text-sm text-[#5c6b7e]">{top.rating}★ · {top.reviewsCount} reviews · {top.city}</p>
                <div className="mt-4 border-t border-[#eceff3] pt-4">
                  <span className="inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">Open demo</span>
                </div>
              </div>
              <img src={art.src} alt={art.alt} className="mt-4 h-44 w-full object-contain lg:mt-4 lg:ps-5" />
            </div>
          )}

          {tab === "Outreach" && top && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <div className="min-w-0 py-4 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="text-sm font-semibold text-[var(--ink)]">WhatsApp note for {top.name}</div>
                <pre className="mt-3 whitespace-pre-wrap border-t border-[#eceff3] pt-3 font-sans text-sm leading-relaxed text-[#3d4b5c]">
{`Hi there

${top.city} mein dentist options dekh raha tha aur aapki ${top.name} sabse top ratings mein aayi — ${top.rating}★ aur ${top.reviewsCount}+ reviews

Ek baat noticed ki: ${top.audit.biggestGap}

Live demo dekhiye (30 seconds):
[your-demo-link]`}
                </pre>
              </div>
              <img src={art.src} alt={art.alt} className="mt-4 hidden h-40 w-full object-contain lg:mt-4 lg:block lg:ps-5" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

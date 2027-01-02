"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ClipboardCheck, Globe, Home, ListOrdered, MessageCircle, PanelsTopLeft, Search } from "lucide-react";
import "@/lib/transitions/ui-generation.css";
import "@/lib/transitions/text-image-generation.css";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import type { Lead, AuditResult } from "@/lib/types";
import { BrandLockup } from "@/components/marketing/BrandLockup";
import { DragScrollRow } from "@/components/marketing/DragScrollRow";

const TABS = [
  { id: "Home", icon: Home },
  { id: "Scrape", icon: Search },
  { id: "Audit", icon: ClipboardCheck },
  { id: "Rank", icon: ListOrdered },
  { id: "Build", icon: PanelsTopLeft },
  { id: "Outreach", icon: MessageCircle },
] as const;

type TabId = (typeof TABS)[number]["id"];

const TAB_ART: Record<TabId, { src: string; width: number; height: number }> = {
  Home: { src: "/brand/preview-home.webp", width: 1024, height: 559 },
  Scrape: { src: "/brand/preview-find.webp", width: 1024, height: 560 },
  Audit: { src: "/brand/preview-audit.webp", width: 1024, height: 559 },
  Rank: { src: "/brand/preview-rank.webp", width: 1024, height: 682 },
  Build: { src: "/brand/preview-build.webp", width: 1024, height: 562 },
  Outreach: { src: "/brand/preview-outreach.webp", width: 2080, height: 1136 },
};

export function DashboardPreview() {
  const t = useTranslations("preview");
  const [tab, setTab] = useState<TabId>("Home");
  const [auditSelectedId, setAuditSelectedId] = useState<string | null>(null);
  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const ranked = useMemo(
    () => leads.map((l) => scoreLead(l, audits[l.id])).sort((a, b) => b.score - a.score),
    [leads, audits],
  );
  const top = ranked[0];
  const withPhone = leads.filter((lead) => lead.phone).length;
  const noSite = leads.filter((lead) => !lead.website).length;
  const auditedCount = Object.keys(audits).length;
  const noSiteAtAll = Object.values(audits).filter((audit) => !audit.hasWebsite).length;
  const avgPageSpeed = auditedCount
    ? Math.round(Object.values(audits).reduce((sum, audit) => sum + audit.pageSpeedScore, 0) / auditedCount)
    : 0;
  const totalLost = Object.values(audits).reduce((sum, audit) => sum + (audit?.estLostRevenuePerMonth ?? 0), 0);
  const panelRef = useRef<HTMLDivElement>(null);
  const art = { ...TAB_ART[tab], alt: t(`tabAlt.${tab}`) };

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
          <nav className="mt-4 space-y-1" aria-label={t("navAria")}>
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
                {t(`tabs.${id}`)}
              </button>
            ))}
          </nav>
          <div className="mt-auto border-t border-[#eceff3] px-2 pt-3">
            <div className="text-xs font-semibold text-[var(--ink)]">{t("workspaceCity")}</div>
            <div className="mt-0.5 text-[11px] text-[#7b8796]">{t("workspaceStatus")}</div>
          </div>
        </aside>

        <div className="min-w-0 flex-1 p-4 sm:p-6">
          <DragScrollRow
            className="mb-4 flex flex-nowrap items-center gap-2 pb-1 pe-6 [mask-image:linear-gradient(to_right,#000_0%,#000_calc(100%-24px),transparent_100%)] md:hidden"
            role="tablist"
            aria-label={t("tabsAria")}
          >
            {TABS.map(({ id }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={(e) => {
                  setTab(id);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
                }}
                className={`shrink-0 whitespace-nowrap select-none rounded-full px-3 py-1.5 text-[13px] font-medium leading-5 tracking-normal ${tab === id ? "bg-[#e8f1ff] text-[#1e1faf]" : "bg-[#f4f7fb] text-[#5c6b7e]"}`}
              >
                {t(`tabs.${id}`)}
              </button>
            ))}
          </DragScrollRow>

          <div className="flex items-start justify-between gap-3 border-b border-[#eceff3] pb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[1.65rem] leading-none text-[var(--ink)]">{t(`tabs.${tab}`)}</h3>
                <span className="preview-badge preview-badge-sample">{t("sampleBadge")}</span>
              </div>
              <p className="mt-2 text-sm text-[#6b7787]">{t(`tabCopy.${tab}`)}</p>
            </div>
            <span className="hidden shrink-0 pt-1 text-xs font-semibold text-[#5c6b7e] sm:inline-flex">
              {leads.length} {t("leadsSuffix")}
            </span>
          </div>

          {tab === "Home" && (
            <div>
              <div className="grid grid-cols-3 border-b border-[#eceff3]">
                {[
                  [t("leadsFound"), String(leads.length)],
                  [t("audited"), String(Object.keys(audits).length)],
                  [t("topScore"), String(top?.score ?? 0)],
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
                    <div className="text-sm font-semibold text-[var(--ink)]">{t("sampleLeads")}</div>
                    <div className="text-xs font-medium text-[#3f4c5c]">{t("topPrefix")} {Math.min(3, ranked.length)}</div>
                  </div>
                  <table className="w-full text-start text-sm">
                    <thead>
                      <tr className="border-y border-[#eceff3] text-xs text-[#7b8796]">
                        <th className="py-2 pe-3 text-start font-semibold">{t("business")}</th>
                        <th className="px-3 py-2 text-end font-semibold">{t("score")}</th>
                        <th className="py-2 ps-3 text-start font-semibold">{t("website")}</th>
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
                              {lead.website ? t("hasSite") : t("noSite")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <aside className="min-w-0 border-t border-[#eceff3] pt-4 lg:border-t-0 lg:ps-5 lg:pt-3">
                  <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="h-36 w-full object-contain" />
                  <div className="mt-3 border-t border-[#eceff3] pt-3 text-xs font-semibold text-[#7b8796]">{t("topProspect")}</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--ink)]">{top?.name}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5c6b7e]">{top?.audit.biggestGap}</p>
                  <div className="mt-3 border-t border-[#eceff3] pt-3 text-xs text-[#5c6b7e]">
                    {top?.rating}★ · {top?.reviewsCount} {t("reviewsLabel")}
                  </div>
                </aside>
              </div>
            </div>
          )}

          {tab === "Scrape" && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <div className="min-w-0 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="grid grid-cols-3 gap-x-4 border-b border-[#eceff3] py-3 text-xs">
                  <div>
                    <div className="font-semibold text-[#7b8796]">{t("niche")}</div>
                    <div className="mt-1 text-sm font-semibold text-[var(--ink)]">{t("nicheValue")}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-[#7b8796]">{t("location")}</div>
                    <div className="mt-1 text-sm font-semibold text-[var(--ink)]">Bandra, Mumbai</div>
                  </div>
                  <div>
                    <div className="font-semibold text-[#7b8796]">{t("count")}</div>
                    <div className="mt-1 text-sm font-semibold tabular-nums text-[var(--ink)]">{leads.length}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 border-b border-[#eceff3]">
                  {[
                    [t("found"), String(leads.length)],
                    [t("withPhone"), String(withPhone)],
                    [t("noSite"), String(noSite)],
                  ].map(([label, value], index) => (
                    <div key={label} className={`min-w-0 py-3 ${index > 0 ? "border-s border-[#eceff3] ps-4" : "pe-4"}`}>
                      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7b8796]">{label}</div>
                      <div className="mt-1 font-display text-xl tabular-nums text-[var(--ink)]">{value}</div>
                    </div>
                  ))}
                </div>
                <div className="py-3 text-sm font-semibold text-[var(--ink)]">{t("results")}</div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-start text-xs">
                    <thead>
                      <tr className="border-y border-[#eceff3] text-[#7b8796]">
                        <th className="py-2 pe-2 text-start font-semibold">#</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("business")}</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("contact")}</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("reviews")}</th>
                        <th className="py-2 ps-2 text-start font-semibold">{t("site")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leads.slice(0, 5).map((lead, index) => (
                        <tr key={lead.id} className="border-b border-[#eceff3] align-top">
                          <td className="py-2.5 pe-2 tabular-nums text-[#7b8796]">{index + 1}</td>
                          <td className="min-w-0 px-2 py-2.5">
                            <div className="font-semibold text-[var(--ink)]">{lead.name}</div>
                            <div className="mt-0.5 text-[#7b8796]">{lead.address}</div>
                          </td>
                          <td className="px-2 py-2.5">
                            <div className="text-[var(--ink)]">{lead.phone ?? t("noPhone")}</div>
                            {lead.whatsapp && <div className="mt-0.5 font-semibold text-[#1e1faf]">WhatsApp</div>}
                          </td>
                          <td className="px-2 py-2.5 tabular-nums text-[var(--ink)]">
                            {lead.rating?.toFixed(1)} <span className="text-[#7b8796]">({lead.reviewsCount})</span>
                          </td>
                          <td className="py-2.5 ps-2">
                            <span className={`preview-badge inline-flex shrink-0 ${lead.website ? "preview-badge-site" : "preview-badge-nosite"}`}>
                              {lead.website ? t("yes") : t("noSite")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="mt-4 hidden h-40 w-full object-contain lg:mt-3 lg:block lg:ps-5" />
            </div>
          )}

          {tab === "Audit" && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <div className="min-w-0 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="grid grid-cols-2 border-b border-[#eceff3] sm:grid-cols-4">
                  {[
                    [t("audited"), `${auditedCount} / ${leads.length}`],
                    [t("noSiteAtAll"), String(noSiteAtAll)],
                    [t("avgPageSpeed"), String(avgPageSpeed)],
                    [t("estLostPerMo"), `₹${totalLost.toLocaleString("en-IN")}`],
                  ].map(([label, value], index) => (
                    <div key={label} className={`min-w-0 py-3 ${index % 2 === 1 ? "border-s border-[#eceff3] ps-3" : "pe-3"} ${index > 1 ? "border-t border-[#eceff3] sm:border-t-0" : ""} ${index > 0 ? "sm:border-s sm:border-[#eceff3] sm:ps-3" : ""}`}>
                      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7b8796]">{label}</div>
                      <div className={`mt-1 font-display text-lg tabular-nums ${label === t("noSiteAtAll") ? "text-[#9a3412]" : "text-[var(--ink)]"}`}>{value}</div>
                    </div>
                  ))}
                </div>
                <AuditLeadIndex leads={leads} audits={audits} selectedId={auditSelectedId} onSelect={setAuditSelectedId} />
              </div>
              <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="mt-4 hidden h-40 w-full object-contain lg:mt-3 lg:block lg:ps-5" />
            </div>
          )}

          {tab === "Rank" && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <div className="min-w-0 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="grid border-b border-[#eceff3] sm:grid-cols-3">
                  {ranked.slice(0, 3).map((lead, index) => (
                    <div key={lead.id} className={`min-w-0 py-3 ${index > 0 ? "border-t border-[#eceff3] sm:border-s sm:border-t-0 sm:ps-3" : "sm:pe-3"} ${index === 1 ? "sm:pe-3" : ""}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7b8796]">{t("rankPrefix")} {String(index + 1).padStart(2, "0")}</div>
                        <div className="font-display text-2xl tabular-nums leading-none text-[var(--ink)]">{lead.score}</div>
                      </div>
                      <div className="mt-2 text-sm font-semibold text-[var(--ink)]">{lead.name}</div>
                      <div className="mt-0.5 text-xs text-[#7b8796]">{lead.address}</div>
                      <div className="mt-2 text-xs text-[#5c6b7e]">₹{lead.audit.estLostRevenuePerMonth.toLocaleString("en-IN")} {t("perMo")} · {lead.reviewsCount} {t("reviewsLabel")}</div>
                    </div>
                  ))}
                </div>
                <div className="py-3 text-sm font-semibold text-[var(--ink)]">{t("allRanked")}</div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-start text-xs">
                    <thead>
                      <tr className="border-y border-[#eceff3] text-[#7b8796]">
                        <th className="py-2 pe-2 text-start font-semibold">#</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("business")}</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("score")}</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("lostPerMo")}</th>
                        <th className="px-2 py-2 text-start font-semibold">{t("site")}</th>
                        <th className="py-2 ps-2 text-end font-semibold">{t("select")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ranked.slice(0, 5).map((lead, index) => (
                        <tr key={lead.id} className="border-b border-[#eceff3]">
                          <td className="py-2.5 pe-2 tabular-nums font-semibold text-[var(--ink)]">{index + 1}</td>
                          <td className="min-w-0 px-2 py-2.5">
                            <div className="font-semibold text-[var(--ink)]">{lead.name}</div>
                            <div className="mt-0.5 text-[#7b8796]">{lead.reviewsCount} {t("reviewsLabel")} · {lead.rating}★</div>
                          </td>
                          <td className="px-2 py-2.5">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 min-w-12 flex-1 overflow-hidden rounded-full bg-[#eef3f8]">
                                <div className="h-full bg-[var(--blue)]" style={{ width: `${lead.score}%` }} />
                              </div>
                              <span className="w-6 text-end tabular-nums font-semibold text-[var(--ink)]">{lead.score}</span>
                            </div>
                          </td>
                          <td className="px-2 py-2.5 tabular-nums text-[var(--ink)]">₹{lead.audit.estLostRevenuePerMonth.toLocaleString("en-IN")}</td>
                          <td className="px-2 py-2.5">
                            <span className={`preview-badge inline-flex shrink-0 ${lead.audit.hasWebsite ? "preview-badge-site" : "preview-badge-nosite"}`}>
                              {lead.audit.hasWebsite ? `${lead.audit.pageSpeedScore} ${t("pageSpeedSuffix")}` : t("none")}
                            </span>
                          </td>
                          <td className="py-2.5 ps-2 text-end">
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${index === 0 ? "bg-[var(--blue)] text-white" : "border border-[#d7e2ee] text-[#3f4c5c]"}`}>
                              {index === 0 ? t("selected") : t("select")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="mt-4 hidden h-40 w-full object-contain lg:mt-3 lg:block lg:ps-5" />
            </div>
          )}

          {tab === "Build" && top && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_220px]">
              <div className="min-w-0 py-4 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7b8796]">{t("previewFor")} {top.name}</div>
                <div className="mt-3 border-t border-[#eceff3] pt-3 font-display text-3xl text-[var(--ink)]">{t("bookWhatsapp")}</div>
                <p className="mt-2 text-sm text-[#5c6b7e]">{top.rating}★ · {top.reviewsCount} {t("reviewsLabel")} · {top.city}</p>
                <div className="mt-4 border-t border-[#eceff3] pt-4">
                  <span className="inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">{t("openDemo")}</span>
                </div>
              </div>
              <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="mt-4 h-44 w-full object-contain lg:mt-4 lg:ps-5" />
            </div>
          )}

          {tab === "Outreach" && top && (
            <div className="grid lg:grid-cols-[minmax(0,1fr)_200px]">
              <div className="min-w-0 py-4 lg:border-e lg:border-[#eceff3] lg:pe-5">
                <div className="text-sm font-semibold text-[var(--ink)]">{t("whatsappFor")} {top.name}</div>
                <pre className="mt-3 whitespace-pre-wrap border-t border-[#eceff3] pt-3 font-sans text-sm leading-relaxed text-[#3d4b5c]">
{`Hi there

${top.city} mein dentist options dekh raha tha aur aapki ${top.name} sabse top ratings mein aayi — ${top.rating}★ aur ${top.reviewsCount}+ reviews

Ek baat noticed ki: ${top.audit.biggestGap}

Live demo dekhiye (30 seconds):
[your-demo-link]`}
                </pre>
              </div>
              <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="mt-4 hidden h-40 w-full object-contain lg:mt-4 lg:block lg:ps-5" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AuditLeadIndex({
  leads,
  audits,
  selectedId,
  onSelect,
}: {
  leads: Lead[];
  audits: Record<string, AuditResult>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations("preview");
  const shown = leads.slice(0, 6);
  const selected = shown.find((lead) => lead.id === selectedId) ?? shown[0];
  const audit = selected ? audits[selected.id] : undefined;

  return (
    <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
      <div className="min-w-0 border-b border-[#eceff3] sm:border-b-0 sm:border-e sm:border-[#eceff3] sm:pe-4">
        {shown.map((lead) => {
          const item = audits[lead.id];
          const active = lead.id === selected?.id;
          return (
            <button
              key={lead.id}
              type="button"
              aria-pressed={active}
              aria-label={`${t("showAuditFor")} ${lead.name}`}
              onClick={() => onSelect(lead.id)}
              className={`flex w-full items-start justify-between gap-3 border-b border-[#eceff3] py-3 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e1faf] ${
                active ? "text-[#1e1faf]" : "text-[var(--ink)]"
              }`}
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{lead.name}</span>
                <span className="mt-0.5 block text-xs text-[#5c6b7e]">{item?.hasWebsite ? t("hasSite") : t("noSite")}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--ink)]">₹{item?.estLostRevenuePerMonth.toLocaleString("en-IN")}</span>
            </button>
          );
        })}
      </div>
      {selected && audit && (
        <article className="min-w-0 py-3 sm:ps-4">
          <div className="text-sm font-semibold text-[var(--ink)]">{selected.name}</div>
          <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7b8796]">{selected.category}</div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5c6b7e]">
            <span className="tabular-nums">{selected.rating?.toFixed(1)} ({selected.reviewsCount})</span>
            {selected.phone && <span className="tabular-nums">{selected.phone}</span>}
            {selected.whatsapp && <span className="font-semibold text-[#1e1faf]">WhatsApp</span>}
            <span className={`preview-badge ${audit.hasWebsite ? "preview-badge-site" : "preview-badge-nosite"}`}>
              {audit.hasWebsite ? t("hasSite") : t("noSite")}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 border-y border-[#eceff3]">
            <div className="py-3 pe-3">
              <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7b8796]">{t("pageSpeed")}</div>
              <div className="mt-1 font-display text-xl tabular-nums text-[var(--ink)]">{audit.pageSpeedScore || "—"}</div>
            </div>
            <div className="border-s border-[#eceff3] py-3 ps-3">
              <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7b8796]">{t("estLostShort")}</div>
              <div className="mt-1 font-display text-xl tabular-nums text-[var(--ink)]">₹{audit.estLostRevenuePerMonth.toLocaleString("en-IN")}</div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {audit.gaps.map((gap) => (
              <span key={gap} className="preview-badge preview-badge-nosite">{gap}</span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#3d4b5c]">{audit.biggestGap}</p>
        </article>
      )}
    </div>
  );
}

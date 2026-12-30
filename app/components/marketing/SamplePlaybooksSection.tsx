"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  FileSearch,
  Layers,
  ListOrdered,
  MapPin,
  MessageSquare,
  Search,
} from "lucide-react";
import { IntlLink } from "@/i18n/navigation";
import {
  Badge,
  Bar,
  Bubble,
  Card,
  Meter,
  Receipt,
  Row,
  Text,
  Thread,
  Window,
} from "@/components/stageshow/kit";
import "./sample-playbooks.css";

type Sample = {
  name: string;
  rating?: number;
  reviewsCount?: number;
  address: string;
  audit: { biggestGap: string; estLostRevenuePerMonth: number };
};

type Playbook = { slug: string; title: string; description: string };

type InspectorTab = "audit" | "rank" | "build";
type DraftLang = "hinglish" | "english";

const PREVIEW_SWATCHES = [
  { id: "cobalt", label: "Cobalt", accent: "#0B6BFF", soft: "#EFF6FF", ink: "#0F2957" },
  { id: "terracotta", label: "Terracotta", accent: "#C2410C", soft: "#FFF7ED", ink: "#431407" },
  { id: "forest", label: "Forest", accent: "#15803D", soft: "#F0FDF4", ink: "#052E16" },
] as const;

const INSPECTOR_TABS: ReadonlyArray<{ id: InspectorTab; label: string }> = [
  { id: "audit", label: "Audit" },
  { id: "rank", label: "Rank" },
  { id: "build", label: "Build" },
];

const RANK_SIGNALS = [
  { label: "No website gap", value: 1.0, tone: "accent" as const },
  { label: "Review proof", value: 0.9, tone: "success" as const },
  { label: "Rating quality", value: 0.94, tone: "success" as const },
  { label: "Local search fit", value: 0.86, tone: "ink" as const },
];

function SampleShowcase({ sample }: { sample: Sample }) {
  const t = useTranslations("samplePlaybooks");
  const tCalc = useTranslations("toolsPage.calculator");
  const [tab, setTab] = useState<InspectorTab>("audit");
  const [draftLang, setDraftLang] = useState<DraftLang>("hinglish");
  const [swatchId, setSwatchId] = useState<(typeof PREVIEW_SWATCHES)[number]["id"]>("cobalt");
  const [copied, setCopied] = useState(false);

  const amount = sample.audit.estLostRevenuePerMonth.toLocaleString("en-IN");
  const rating = sample.rating ?? 0;
  const reviews = sample.reviewsCount ?? 0;
  const swatch = PREVIEW_SWATCHES.find((s) => s.id === swatchId) ?? PREVIEW_SWATCHES[0];
  const activeTabIndex = INSPECTOR_TABS.findIndex((item) => item.id === tab);

  const draftLines =
    draftLang === "hinglish"
      ? {
          greeting: "Hi there",
          hook: `Bandra, Mumbai mein dentist options dekh raha tha aur aapki ${sample.name} top ratings mein aayi — ${rating}★ aur ${reviews}+ reviews.`,
          gap: `Ek baat noticed ki: ${sample.audit.biggestGap}`,
        }
      : {
          greeting: "Hi there",
          hook: `I was looking at dental clinics in Bandra, Mumbai and ${sample.name} stood out — ${rating}★ across ${reviews}+ reviews.`,
          gap: `One quick gap I noticed: ${sample.audit.biggestGap}`,
        };

  const fullDraftText = `${draftLines.greeting}\n\n${draftLines.hook}\n\n${draftLines.gap}`;

  async function handleCopyDraft() {
    try {
      await navigator.clipboard.writeText(fullDraftText);
    } catch {
      // Clipboard may be blocked in restricted contexts; still give calm visual feedback.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="sp-hero" style={{ ["--ss-accent" as string]: "#076ff8" }}>
      <Window url="app.slingif.com/leads" className="sp-window">
        <div className="sp-window-body">
          <div className="sp-toolbar">
            <Badge tone="accent" dot className="sp-kicker-badge">
              {t("sampleKicker")}
            </Badge>

            <div className="sp-seg" role="tablist" aria-label="Sample lead workflow">
              <span
                className="sp-seg-thumb"
                aria-hidden="true"
                style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
              />
              {INSPECTOR_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className="sp-seg-btn"
                  data-active={tab === item.id || undefined}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sp-lead-header">
            <div className="sp-lead-title">{sample.name}</div>
            <div className="sp-lead-meta">
              {rating}★ · {reviews} {t("reviewsLabel")} · {sample.address}
            </div>
          </div>

          <div className="sp-panel" role="tabpanel" aria-label={tab}>
            {tab === "audit" && (
              <>
                <p className="sp-gap">{sample.audit.biggestGap}</p>
                <div className="sp-estimate">
                  <span className="sp-estimate-val">
                    {t("estPrefix")} ₹{amount} {t("estSuffix")}
                  </span>
                  <span className="sp-estimate-note">{tCalc("disclaimer")}</span>
                </div>
                <div className="sp-rows" aria-hidden="true">
                  <Row pad={0} className="sp-row" title={<Text>Audit</Text>}>
                    <Badge tone="success" dot>
                      Gap named
                    </Badge>
                  </Row>
                  <Row pad={0} className="sp-row" title={<Bar w={118} />}>
                    <Bar w={52} />
                  </Row>
                  <Row pad={0} className="sp-row sp-row-last" title={<Bar w={92} />}>
                    <Bar w={44} />
                  </Row>
                </div>
              </>
            )}

            {tab === "rank" && (
              <div className="sp-rank-pane">
                <div className="sp-rank-top">
                  <div className="sp-rank-score">
                    <span className="sp-rank-num">#1</span>
                    <span className="sp-rank-label">Top of list</span>
                  </div>
                  <Badge tone="accent" dot>
                    Ready to pitch
                  </Badge>
                </div>
                <div className="sp-meters">
                  {RANK_SIGNALS.map((sig) => (
                    <div key={sig.label} className="sp-meter-row">
                      <span className="sp-meter-name">{sig.label}</span>
                      <Meter value={sig.value} tone={sig.tone} className="sp-meter-bar" />
                      <span className="sp-meter-pct">{Math.round(sig.value * 100)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "build" && (
              <div className="sp-build-pane">
                <div className="sp-swatches" role="group" aria-label="Preview style mood">
                  <span className="sp-swatches-label">Style mood</span>
                  <div className="sp-swatches-list">
                    {PREVIEW_SWATCHES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={swatchId === s.id}
                        aria-label={s.label}
                        className="sp-swatch"
                        data-active={swatchId === s.id || undefined}
                        onClick={() => setSwatchId(s.id)}
                      >
                        <span className="sp-swatch-dot" style={{ background: s.accent }} />
                        <span>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="sp-mini-site"
                  style={{
                    background: swatch.soft,
                    borderColor: `${swatch.accent}2e`,
                    color: swatch.ink,
                  }}
                >
                  <div className="sp-mini-site-top">
                    <span className="sp-mini-site-name">{sample.name}</span>
                    <span className="sp-mini-site-rating">{rating}★</span>
                  </div>
                  <div className="sp-mini-site-sub">
                    {reviews} {t("reviewsLabel")} · Bandra West
                  </div>
                  <div className="sp-mini-site-actions">
                    <span
                      className="sp-mini-site-cta"
                      style={{ background: swatch.accent }}
                    >
                      Book on WhatsApp
                    </span>
                    <span className="sp-mini-site-bar" aria-hidden="true" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Window>

      <Card className="sp-satellite">
        <div className="sp-sat-head">
          <div className="sp-sat-title-wrap">
            <span className="sp-wa-dot" aria-hidden="true" />
            <span className="sp-sat-title">{t("draftTitle")}</span>
          </div>
          <div className="sp-lang-toggle" role="group" aria-label="Draft language">
            <button
              type="button"
              aria-pressed={draftLang === "hinglish"}
              data-active={draftLang === "hinglish" || undefined}
              onClick={() => setDraftLang("hinglish")}
            >
              Hinglish
            </button>
            <button
              type="button"
              aria-pressed={draftLang === "english"}
              data-active={draftLang === "english" || undefined}
              onClick={() => setDraftLang("english")}
            >
              EN
            </button>
          </div>
        </div>

        <Thread app="sms" className="sp-thread">
          <Bubble from="me" tail={false}>
            {draftLines.greeting} — {draftLines.hook}
          </Bubble>
          <Bubble from="me" tail>
            {draftLines.gap}
          </Bubble>
          <Receipt show>Ready to send</Receipt>
        </Thread>

        <div className="sp-sat-foot">
          <button
            type="button"
            className="sp-copy-btn"
            data-copied={copied || undefined}
            onClick={handleCopyDraft}
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span>{copied ? "Copied draft" : "Copy draft"}</span>
          </button>
        </div>
      </Card>
    </div>
  );
}

function AudienceVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="sp-tile-well sp-vis-rank" aria-hidden="true">
        <div className="sp-mini-row is-focus">
          <span className="sp-mini-pill">#1</span>
          <span className="sp-mini-name">Top gap</span>
          <span className="sp-mini-tag">No site</span>
        </div>
        <div className="sp-mini-row">
          <Bar w={20} h={8} />
          <Bar w={96} h={8} />
          <Bar w={36} h={8} />
        </div>
        <div className="sp-mini-row">
          <Bar w={20} h={8} />
          <Bar w={74} h={8} />
          <Bar w={36} h={8} />
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="sp-tile-well sp-vis-flow" aria-hidden="true">
        <span className="sp-flow-node">
          <FileSearch size={14} />
          <span>Audit</span>
        </span>
        <ArrowRight size={13} className="sp-flow-arrow" />
        <span className="sp-flow-node is-accent">
          <ListOrdered size={14} />
          <span>Rank</span>
        </span>
        <ArrowRight size={13} className="sp-flow-arrow" />
        <span className="sp-flow-node">
          <Layers size={14} />
          <span>Build</span>
        </span>
      </div>
    );
  }
  return (
    <div className="sp-tile-well sp-vis-offer" aria-hidden="true">
      <div className="sp-offer-chip is-done">
        <Check size={13} />
        <span>Demo ready</span>
      </div>
      <div className="sp-offer-chip">
        <MessageSquare size={13} />
        <span>Draft ready</span>
      </div>
    </div>
  );
}

function PlaybookVisual({ kind }: { kind: "pitch" | "niche" | "pricing" | "find" | "clients" }) {
  if (kind === "pitch") {
    return (
      <div className="sp-pb-visual sp-pb-pitch" aria-hidden="true">
        <div className="sp-pitch-chips">
          <span>1. Business name</span>
          <span>2. Rating &amp; reviews</span>
          <span className="is-accent">3. One clear gap</span>
        </div>
        <div className="sp-pitch-bubbles">
          <div className="sp-pb-bubble">Noticed 140+ reviews and no website yet.</div>
          <div className="sp-pb-bubble is-me">Built a quick mobile demo — want a look?</div>
        </div>
      </div>
    );
  }
  if (kind === "niche") {
    return (
      <div className="sp-pb-visual sp-pb-chips" aria-hidden="true">
        <span className="sp-chip-ui">
          <Search size={12} />
          Dentist
        </span>
        <span className="sp-chip-ui is-accent">
          <MapPin size={12} />
          Bandra West
        </span>
      </div>
    );
  }
  if (kind === "pricing") {
    return (
      <div className="sp-pb-visual sp-pb-split" aria-hidden="true">
        <div className="sp-split-box">
          <span className="sp-split-k">Tool</span>
          <span className="sp-split-v">Monthly</span>
        </div>
        <div className="sp-split-box is-accent">
          <span className="sp-split-k">Your offer</span>
          <span className="sp-split-v">One-time</span>
        </div>
      </div>
    );
  }
  if (kind === "find") {
    return (
      <div className="sp-pb-visual sp-pb-list" aria-hidden="true">
        <div className="sp-mini-row is-focus">
          <Bar w={82} h={7} />
          <Badge tone="warning" dot>
            No site
          </Badge>
        </div>
        <div className="sp-mini-row">
          <Bar w={104} h={7} />
          <Bar w={42} h={7} />
        </div>
      </div>
    );
  }
  return (
    <div className="sp-pb-visual sp-pb-steps" aria-hidden="true">
      <div className="sp-steps-labels">
        <span>Demo</span>
        <span>Note</span>
        <span>Reply</span>
      </div>
      <Meter value={0.68} tone="accent" />
    </div>
  );
}

export function SamplePlaybooksSection({
  sample,
  playbooks,
}: {
  sample: Sample;
  playbooks: readonly Playbook[];
}) {
  const t = useTranslations("samplePlaybooks");
  const audience = t.raw("audience") as Array<{ title: string; body: string }>;
  const tBooks = useTranslations("playbooks.items");

  const localizedKind = (slug: string, idx: number): "pitch" | "niche" | "pricing" => {
    if (slug.includes("pitch") || idx === 0) return "pitch";
    if (slug.includes("niche") || idx === 1) return "niche";
    return "pricing";
  };

  return (
    <section id="playbooks" className="sample-playbooks scroll-mt-24">
      <div className="sample-playbooks-inner">
        <SampleShowcase sample={sample} />

        <div className="sp-section">
          <div className="sp-section-head">
            <h2>{t("builtFor")}</h2>
          </div>
          <div className="sp-audience-grid">
            {audience.map((item, idx) => (
              <div key={item.title} className={`sp-audience-card${idx === 1 ? " is-dark" : ""}`}>
                <AudienceVisual index={idx} />
                <div className="sp-card-copy">
                  <div className="sp-card-title">{item.title}</div>
                  <p className="sp-card-body">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sp-section">
          <div className="sp-section-head">
            <h2>{t("playbooksTitle")}</h2>
            <span className="sp-section-meta">
              <BookOpen size={13} aria-hidden="true" />5 practical guides
            </span>
          </div>
          <div className="sp-books-grid">
            {playbooks.map((p, idx) => {
              const kind = localizedKind(p.slug, idx);
              const featured = idx === 0;
              return (
                <IntlLink
                  key={p.slug}
                  href={`/playbooks/${p.slug}`}
                  className={`sp-book-card${featured ? " is-featured" : ""}`}
                >
                  <PlaybookVisual kind={kind} />
                  <div className="sp-book-copy">
                    <div className="sp-book-title-row">
                      <span className="sp-book-title">{tBooks(`${p.slug}.title`)}</span>
                      <ArrowUpRight size={16} className="sp-book-arrow" aria-hidden="true" />
                    </div>
                    <p className="sp-card-body">{tBooks(`${p.slug}.description`)}</p>
                  </div>
                </IntlLink>
              );
            })}
            <Link href="/playbooks/how-to-find-businesses-without-websites" className="sp-book-card">
              <PlaybookVisual kind="find" />
              <div className="sp-book-copy">
                <div className="sp-book-title-row">
                  <span className="sp-book-title">How to find businesses without websites</span>
                  <ArrowUpRight size={16} className="sp-book-arrow" aria-hidden="true" />
                </div>
                <p className="sp-card-body">
                  Step-by-step Google Maps filtering, auditing, and prospect ranking.
                </p>
              </div>
            </Link>
            <Link href="/playbooks/how-to-get-web-design-clients" className="sp-book-card">
              <PlaybookVisual kind="clients" />
              <div className="sp-book-copy">
                <div className="sp-book-title-row">
                  <span className="sp-book-title">How to get web design clients</span>
                  <ArrowUpRight size={16} className="sp-book-arrow" aria-hidden="true" />
                </div>
                <p className="sp-card-body">
                  Use demo-first WhatsApp notes and one-time pricing to win local shops.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

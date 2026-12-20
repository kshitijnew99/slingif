"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Avatar,
  Bar,
  Count,
  Icon,
  Meter,
  Row,
  Stage,
  Text,
  Window,
  useReducedMotion,
} from "@/components/stageshow/kit";
import type { Act } from "@/components/stageshow/kit";
import "./features-bento.css";

// Features bento. Planned before the tiles were built:
//
//   Tile            Span   Kind        The one thing                         Moves
//   Ranked leads    2 × 1  Hero UI     seeded dentists, strongest gap first  the top row selects, No site settles
//   Sample run      1 × 1  Stat        12 leads in the Bandra demo set       counts up to 12
//   Outreach note   1 × 1  Object      the WhatsApp draft itself             rises out of the crop
//   Audit           1 × 1  Component   one clinic, its gap, the estimate     the speed meter fills
//   Niches          1 × 1  Collection  niche chips bleeding off the right    chips arrive in order
//
// One window in the grid, on the hero. Neighbors differ in kind.
// Each picture is its own Stage. Each tile plays one beat, once, staggered.

const STEP = 110;
const LEAD = 450;

type Beat = { on: boolean };
const before: Beat = { on: false };
const after: Beat = { on: true };
const beat = (i: number) => async (a: Act<Beat>) => {
  await a.wait(LEAD + i * STEP);
  await a.set({ on: true });
};

const LOOK = {
  "--ss-accent": "#076ff8",
  "--ss-radius-md": "9px",
  "--ss-radius-lg": "16px",
} as const;

function Tile({
  area,
  title,
  children,
  picture,
}: {
  area: string;
  title: ReactNode;
  children?: ReactNode;
  picture?: ReactNode;
}) {
  return (
    <section className={`ll-tile ll-tile--${area}`} data-crop="">
      {title ? (
        <p className="ll-copy">
          {title} {children}
        </p>
      ) : (
        children
      )}
      {picture}
    </section>
  );
}

function usePictureWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(Math.max(1, node.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

function useInView<T extends Element>(delay: number) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => setSeen(true), delay);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [delay]);
  return [ref, seen] as const;
}

const LEADS = [
  { name: "Smile Studio Dental Clinic", short: "Smile Studio", place: "Linking Road", score: "100" },
  { name: "Dr. Mehta's Dental Hub", short: "Dr. Mehta", place: "Pali Hill", score: "100" },
  { name: "Dental Square", short: "Dental Square", place: "SV Road", score: "95" },
];

function Ranked({ on, compact }: { on: boolean; compact: boolean }) {
  const t = useTranslations("bento");
  const places = t.raw("places") as string[];
  const list = (
    <div className="ll-list">
      {LEADS.map((lead, i) => (
        <Row
          key={lead.name}
          selected={on && i === 0}
          lead={<Avatar name={lead.name} size={28} />}
          title={<Text className="ll-name">{compact ? lead.short : lead.name}</Text>}
          subtitle={<Text className="ll-sub">{places[i] ?? lead.place}</Text>}
          meta={
            i === 0 ? (
              <span className="ll-flag" data-on={on || undefined}>
                {t("noSite")}
              </span>
            ) : (
              <Text className="ll-score">{lead.score}</Text>
            )
          }
        />
      ))}
      {[68, 52, 74].map((w) => (
        <Row
          key={w}
          lead={<Bar w={28} h={28} r={14} tone={2} />}
          title={<Bar w={w + 40} h={7} tone={3} />}
          subtitle={<Bar w={w} h={6} tone={2} />}
          meta={<Bar w={28} h={7} tone={2} />}
        />
      ))}
    </div>
  );

  if (compact) {
    return (
      <Window title={t("windowTitle")} className="ll-window ll-window--compact" body={{ "data-crop": "" }}>
        {list}
      </Window>
    );
  }

  return (
    <Window title={t("windowTitle")} className="ll-window" body={{ "data-crop": "" }}>
      {list}
    </Window>
  );
}

function Hero() {
  const t = useTranslations("bento");
  const [picture, width] = usePictureWidth();
  const compact = width < 560;
  return (
    <Tile
      area="hero"
      title={<b>{t("heroBold")}</b>}
      picture={
        <div ref={picture} className="ll-picture ll-picture--hero">
          <Stage<Beat>
            width={width}
            height={compact ? 300 : 286}
            initial={before}
            poster={after}
            play="once"
            script={beat(0)}
            tokens={LOOK}
            className="ll-stage"
          >
            {(s) => <Ranked on={s.on} compact={compact} />}
          </Stage>
        </div>
      }
    >
      {t("heroSub")}
    </Tile>
  );
}

function SampleRun() {
  const t = useTranslations("bento");
  const reduced = useReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>(LEAD + STEP);
  return (
    <Tile area="stat" title={null}>
      <div ref={ref} className="ll-stat">
        <span className="ll-stat-lead">{t("statLead")}</span>
        <span className="ll-stat-number">
          <Count value={seen || reduced ? 12 : 0} duration={1100} />
          <span className="ll-stat-unit">{t("statUnit")}</span>
        </span>
        <span className="ll-stat-label">{t("statLabel")}</span>
      </div>
    </Tile>
  );
}

function OutreachNote() {
  const t = useTranslations("bento");
  return (
    <Tile
      area="note"
      title={<b>{t("noteBold")}</b>}
      picture={
        <div className="ll-picture ll-picture--small">
          <Stage<Beat>
            width={360}
            height={214}
            initial={before}
            poster={after}
            play="once"
            script={beat(2)}
            tokens={LOOK}
            className="ll-stage"
          >
            {(s) => (
              <div className="ll-note" data-on={s.on || undefined}>
                <span className="ll-note-kicker">
                  <Icon name="send" size={14} />
                  {t("noteKicker")}
                </span>
                <p>{t("noteLine1")}</p>
                <p>{t("noteLine2")}</p>
                <p>{t("noteLine3")}</p>
              </div>
            )}
          </Stage>
        </div>
      }
    >
      {t("noteSub")}
    </Tile>
  );
}

function AuditCard() {
  const t = useTranslations("bento");
  const [picture, width] = usePictureWidth();
  return (
    <Tile
      area="audit"
      title={<b>{t("auditBold")}</b>}
      picture={
        <div ref={picture} className="ll-picture ll-picture--aligned">
          <Stage<Beat>
            width={width}
            height={220}
            initial={before}
            poster={after}
            play="once"
            script={beat(3)}
            tokens={LOOK}
            className="ll-stage"
          >
            {(s) => (
              <div className="ll-audit">
                <Text className="ll-audit-name">{t("auditClinic")}</Text>
                <p className="ll-audit-gap">{t("auditGap")}</p>
                <div className="ll-audit-meter">
                  <Meter value={s.on ? 0.28 : 0.04} />
                </div>
                <div className="ll-audit-foot">
                  <span className="ll-audit-amount">₹48,000</span>
                  <span className="ll-audit-unit">{t("auditUnit")}</span>
                </div>
                <p className="ll-audit-note">{t("auditNote")}</p>
              </div>
            )}
          </Stage>
        </div>
      }
    >
      {t("auditSub")}
    </Tile>
  );
}

function NicheSet() {
  const t = useTranslations("bento");
  const niches = t.raw("niches") as string[];
  const [picture, width] = usePictureWidth();
  return (
    <Tile
      area="niches"
      title={<b>{t("nichesBold")}</b>}
      picture={
        <div ref={picture} className="ll-picture ll-picture--aligned">
          <Stage<Beat>
            width={width}
            height={196}
            initial={before}
            poster={after}
            play="once"
            script={beat(4)}
            tokens={LOOK}
            className="ll-stage"
          >
            {(s) => (
              <div className="ll-niches" data-on={s.on || undefined}>
                {niches.map((niche) => (
                  <span key={niche} className="ll-niche">
                    {niche}
                  </span>
                ))}
              </div>
            )}
          </Stage>
        </div>
      }
    >
      {t("nichesSub")}
    </Tile>
  );
}

export function FeaturesBento() {
  return (
    <div className="ll-bento">
      <div className="ll-grid">
        <Hero />
        <SampleRun />
        <OutreachNote />
        <AuditCard />
        <NicheSet />
      </div>
    </div>
  );
}

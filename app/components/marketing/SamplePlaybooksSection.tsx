"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Badge, Card, Row, Stage, Text, Window } from "@/components/stageshow/kit";
import "./sample-playbooks.css";

type Sample = {
  name: string;
  rating?: number;
  reviewsCount?: number;
  address: string;
  audit: { biggestGap: string; estLostRevenuePerMonth: number };
};

type Playbook = { slug: string; title: string; description: string };

const AUDIENCE = [
  ["Freelance web designer", "One person finding the next local client between projects."],
  ["Small studio", "A short list, ranked, so the team builds for the strongest gap first."],
  ["First website offer", "A demo and a draft, before any price is discussed on WhatsApp."],
] as const;

function SampleStage({ sample }: { sample: Sample }) {
  const amount = sample.audit.estLostRevenuePerMonth.toLocaleString("en-IN");
  const rating = sample.rating ?? 0;
  const reviews = sample.reviewsCount ?? 0;
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1040);
  const [height, setHeight] = useState(460);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(320, Math.round(el.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const fit = () => {
      const stage = el.querySelector(".sample-stage .ss-stage, .ss-stage");
      const win = el.querySelector(".sample-window");
      const draft = el.querySelector(".sample-draft");
      if (!stage || !win || !draft) return;
      const draftEl = draft as HTMLElement;
      if (width < 860) {
        const top = win.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 12;
        draftEl.style.position = "absolute";
        draftEl.style.top = `${Math.round(top)}px`;
        draftEl.style.left = "0";
        draftEl.style.right = "0";
        draftEl.style.width = "auto";
      } else {
        draftEl.style.position = "";
        draftEl.style.top = "";
        draftEl.style.left = "";
        draftEl.style.right = "";
        draftEl.style.width = "";
      }
      const bottom = Math.max(win.getBoundingClientRect().bottom, draft.getBoundingClientRect().bottom);
      const next = Math.ceil(bottom - stage.getBoundingClientRect().top + (width < 860 ? 16 : 28));
      setHeight((prev) => (Math.abs(prev - next) > 2 ? next : prev));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, sample.name]);

  const stacked = width < 860;
  return (
    <div ref={host}>
    <Stage
      width={width}
      height={height}
      fidelity="realistic"
      greys="cool"
      accent="#0B6BFF"
      className="sample-stage"
      tokens={{ "--ss-font": "var(--font-sans)", "--ss-accent": "#0B6BFF" }}
    >
      {() => {
        const compact = stacked;
        return (
          <>
            <Window url="app.slingif.com/leads" className={`sample-window${compact ? " is-compact" : ""}`}>
              <div className="sample-window-body">
                <div className="sample-kicker">Sample result · demo data</div>
                <div className="sample-name">{sample.name}</div>
                <div className="sample-meta">
                  {rating}★ · {reviews} reviews · {sample.address}
                </div>
                <p className="sample-gap">{sample.audit.biggestGap}</p>
                <div className="sample-estimate">
                  <span>Estimated ₹{amount} / month</span>
                  <span className="sample-note">Sales estimate, not measured revenue.</span>
                </div>
                <div className="sample-preview">
                  Demo preview: {sample.name} · Book on WhatsApp · {reviews} reviews
                </div>
                {!compact && (
                  <div className="sample-rows">
                    <Row pad={0} className="sample-row" title={<Text>Audit</Text>}>
                      <Badge>Gap named</Badge>
                    </Row>
                    <Row pad={0} className="sample-row" title={<Text>Rank</Text>}>
                      <Badge>Top of list</Badge>
                    </Row>
                  </div>
                )}
              </div>
            </Window>
            <Card className={`sample-draft${compact ? " is-compact" : ""}`}>
              <div className="sample-draft-label">WhatsApp draft</div>
              <pre className="sample-draft-text">{`Hi there

Bandra, Mumbai mein dentist options dekh raha tha aur aapki ${sample.name} sabse top ratings mein aayi — ${rating}★ aur ${reviews}+ reviews

Ek baat noticed ki: ${sample.audit.biggestGap}`}</pre>
            </Card>
          </>
        );
      }}
    </Stage>
    </div>
  );
}

export function SamplePlaybooksSection({ sample, playbooks }: { sample: Sample; playbooks: readonly Playbook[] }) {
  return (
    <section id="playbooks" className="sample-playbooks scroll-mt-24">
      <div className="sample-playbooks-inner">
        <SampleStage sample={sample} />

        <div className="sample-audience">
          <h2>Built for</h2>
          <div className="sample-audience-grid">
            {AUDIENCE.map(([title, body]) => (
              <div key={title} className="sample-audience-item">
                <div className="sample-audience-title">{title}</div>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sample-books">
          <h2>Playbooks</h2>
          <div className="sample-books-grid">
            {playbooks.map((p) => (
              <Link key={p.slug} href={`/playbooks/${p.slug}`} className="sample-book">
                <div className="sample-book-title">{p.title}</div>
                <p>{p.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export function PageHead({
  title,
  subtitle,
  eyebrow,
  action,
}: {
  title: string;
  subtitle: string;
  eyebrow?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--blue)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[28px] leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-[1.5] text-[var(--muted-ink)]">
          {subtitle}
        </p>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </header>
  );
}

const STEPS = [
  { href: "/app/scrape", label: "Scrape", num: 1 },
  { href: "/app/audit", label: "Audit", num: 2 },
  { href: "/app/rank", label: "Rank", num: 3 },
  { href: "/app/build", label: "Build", num: 4 },
  { href: "/app/outreach", label: "Outreach", num: 5 },
] as const;

export function PipelineRail({
  current,
  done = [],
}: {
  current: 1 | 2 | 3 | 4 | 5;
  done?: number[];
}) {
  return (
    <nav
      aria-label="Pipeline steps"
      className="dash-card mb-5 flex items-center gap-1 overflow-x-auto p-1.5"
    >
      {STEPS.map((step, i) => {
        const isCurrent = step.num === current;
        const isDone = done.includes(step.num);
        return (
          <div key={step.href} className="flex min-w-0 flex-1 items-center gap-1">
            <Link
              href={step.href}
              aria-current={isCurrent ? "step" : undefined}
              className={`dash-btn flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-[14px] px-3 py-2 text-xs font-semibold ${
                isCurrent
                  ? "bg-[var(--pale)] text-[var(--blue)] shadow-[inset_0_0_0_1px_var(--line-cool)]"
                  : isDone
                    ? "text-[var(--ink)] hover:bg-[var(--cream)]"
                    : "text-[var(--muted-ink)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                  isCurrent
                    ? "bg-[var(--blue)] text-white"
                    : isDone
                      ? "bg-[var(--success-bg)] text-[var(--success-fg)]"
                      : "bg-[var(--cream)] text-[var(--muted-ink)]"
                }`}
              >
                {isDone && !isCurrent ? <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" /> : step.num}
              </span>
              <span>{step.label}</span>
            </Link>
            {i < STEPS.length - 1 ? (
              <span className="h-px w-2 shrink-0 bg-[var(--line)] sm:w-3" aria-hidden="true" />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}

export function EmptyState({
  title,
  body,
  href,
  cta,
  onAction,
}: {
  title: string;
  body: string;
  href?: string;
  cta: string;
  onAction?: () => void;
}) {
  return (
    <div className="dash-card border-dashed px-6 py-10 text-center">
      <h2 className="font-display text-lg text-[var(--ink)]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-[1.55] text-[var(--muted-ink)]">{body}</p>
      {href ? (
        <Link href={href} className="dash-btn dash-btn-primary mt-5">
          {cta}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : onAction ? (
        <button type="button" onClick={onAction} className="dash-btn dash-btn-primary mt-5">
          {cta}
        </button>
      ) : null}
    </div>
  );
}

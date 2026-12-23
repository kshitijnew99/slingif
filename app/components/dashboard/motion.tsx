"use client";

import { useEffect, useRef, useState } from "react";

/**
 * transitions.dev: Number pop-in (02-number-pop-in.md)
 * Animates only changed digits on value updates with tabular-nums stability.
 */
export function AnimatedNumber({ value, className = "" }: { value: string | number; className?: string }) {
  const next = String(value);
  const [prev, setPrev] = useState(next);
  const [animating, setAnimating] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  const lastRef = useRef(next);

  useEffect(() => {
    if (lastRef.current === next) return;
    const prevValue = lastRef.current;
    lastRef.current = next;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      setPrev(prevValue);
      setAnimating(false);
      requestAnimationFrame(() => {
        if (ref.current) void ref.current.offsetHeight;
        setAnimating(true);
      });
      timer = setTimeout(() => setAnimating(false), 680);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [next]);

  let same = 0;
  while (same < prev.length && same < next.length && prev[same] === next[same]) same++;

  return (
    <span ref={ref} className={`t-digit-group ${animating ? "is-animating" : ""} ${className}`} aria-label={next}>
      {[...next].map((ch, i) => {
        const isDigit = /\d/.test(ch);
        if (!animating || i < same || !isDigit) {
          return (
            <span key={`${i}-${ch}`} className="t-digit" data-same="" aria-hidden="true">
              {ch}
            </span>
          );
        }
        const fromEnd = next.length - 1 - i;
        const stagger = fromEnd === 1 ? "1" : fromEnd === 0 ? "2" : undefined;
        const oldCh = prev[prev.length - (next.length - i)];
        return (
          <span key={`${i}-${next}`} className="t-digit-slot" data-stagger={stagger} aria-hidden="true">
            {oldCh && /\d/.test(oldCh) ? (
              <span className="t-digit-old" aria-hidden="true">
                {oldCh}
              </span>
            ) : null}
            <span className="t-digit">{ch}</span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * transitions.dev: Text states swap (04-text-states-swap.md)
 * Three-phase blurred swap when button/status copy changes in place.
 */
export function TextStateSwap({ text, className = "" }: { text: string; className?: string }) {
  const [shown, setShown] = useState(text);
  const [phase, setPhase] = useState<"rest" | "exit" | "enter">("rest");
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (text === shown) return;
    let t1: ReturnType<typeof setTimeout> | undefined;
    const f0 = requestAnimationFrame(() => {
      setPhase("exit");
      t1 = setTimeout(() => {
        setShown(text);
        setPhase("enter");
        requestAnimationFrame(() => {
          if (ref.current) void ref.current.offsetHeight;
          setPhase("rest");
        });
      }, 150);
    });
    return () => {
      cancelAnimationFrame(f0);
      if (t1) clearTimeout(t1);
    };
  }, [text, shown]);

  const cls =
    phase === "exit" ? "is-exit" : phase === "enter" ? "is-enter-start" : "";

  return (
    <span ref={ref} className={`t-text-swap ${cls} ${className}`}>
      {shown}
    </span>
  );
}

/**
 * transitions.dev: Success check (10-success-check.md)
 * Fade + rotate + Y-bob + SVG stroke-draw checkmark.
 */
export function SuccessCheck({
  show = true,
  className = "h-5 w-5 text-[var(--success-fg)]",
  strokeWidth = 2.4,
}: {
  show?: boolean;
  className?: string;
  strokeWidth?: number;
}) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const [state, setState] = useState<"in" | "out">(show ? "in" : "out");

  useEffect(() => {
    if (pathRef.current) {
      const len = Math.ceil(pathRef.current.getTotalLength()) + 1;
      pathRef.current.style.strokeDasharray = String(len);
      if (!show) pathRef.current.style.strokeDashoffset = String(len);
    }
    if (show) {
      const f1 = requestAnimationFrame(() => {
        setState("out");
        const f2 = requestAnimationFrame(() => setState("in"));
        return () => cancelAnimationFrame(f2);
      });
      return () => cancelAnimationFrame(f1);
    }
    const f = requestAnimationFrame(() => setState("out"));
    return () => cancelAnimationFrame(f);
  }, [show]);

  return (
    <span className={`t-success-check ${className}`} data-state={state} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          ref={pathRef}
          d="M5 12.5L9.5 17L19 7.5"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Animated capacity bar using GPU scaleX transform.
 */
export function CapacityBar({
  label,
  value,
  max,
  tone = "blue",
  suffix = "",
}: {
  label: string;
  value: number;
  max: number;
  tone?: "blue" | "success" | "warn" | "danger";
  suffix?: string;
}) {
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const [mountedPct, setMountedPct] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMountedPct(pct));
    return () => cancelAnimationFrame(frame);
  }, [pct]);

  const fillColor =
    tone === "success"
      ? "var(--success-fg)"
      : tone === "warn"
        ? "#d97706"
        : tone === "danger"
          ? "#dc2626"
          : "var(--blue)";

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--body)]">{label}</span>
        <span className="tabular-nums text-[var(--muted-ink)]">
          <strong className="font-semibold text-[var(--ink)]">{value.toLocaleString()}</strong>
          {max > 0 ? ` / ${max.toLocaleString()}` : ""}
          {suffix}
        </span>
      </div>
      <div className="dash-capacity-track" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={Math.max(max, 1)}>
        <div
          className="dash-capacity-fill"
          style={{ transform: `scaleX(${mountedPct})`, backgroundColor: fillColor }}
        />
      </div>
    </div>
  );
}

/**
 * Animated SVG progress ring with tabular-nums center readout.
 */
export function ProgressRing({
  value,
  max = 100,
  size = 84,
  stroke = 8,
  label,
  sublabel,
  tone = "blue",
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  tone?: "blue" | "success";
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const [mountedRatio, setMountedRatio] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMountedRatio(ratio));
    return () => cancelAnimationFrame(frame);
  }, [ratio]);

  const offset = circumference * (1 - mountedRatio);
  const color = tone === "success" ? "var(--success-fg)" : "var(--blue)";

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--cream)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="dash-ring-progress"
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="font-display text-lg tabular-nums text-[var(--ink)]">{label ?? `${Math.round(ratio * 100)}%`}</span>
        {sublabel ? <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted-ink)]">{sublabel}</span> : null}
      </div>
    </div>
  );
}

/**
 * transitions.dev: Skeleton loader and reveal (14-skeleton-reveal.md)
 * Keeps layout height stable while fading + cross-blurring to real content.
 */
export function SkeletonReveal({
  loading,
  skeleton,
  children,
  className = "",
}: {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`t-skel ${loading ? "" : "is-revealed"} ${className}`} aria-busy={loading}>
      <div className={`t-skel-skeleton ${loading ? "is-pulsing" : ""}`} aria-hidden={!loading}>
        {skeleton}
      </div>
      <div className="t-skel-content relative">{children}</div>
    </div>
  );
}

/** Shared workspace loading skeleton using transitions.dev pulse styling. */
export function WorkspaceSkeleton() {
  return (
    <div className="space-y-5 p-4 md:p-8" role="status" aria-label="Loading workspace">
      <div className="space-y-2 t-skel-skeleton is-pulsing relative">
        <div className="h-7 w-40 rounded-xl bg-[var(--cream)]" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-[var(--cream)]" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="dash-card h-28 p-4">
            <div className="h-3 w-20 rounded bg-[var(--cream)]" />
            <div className="mt-4 h-7 w-14 rounded-lg bg-[var(--cream)]" />
            <div className="mt-3 h-2 w-full rounded-full bg-[var(--cream)]" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="dash-card h-52 p-5">
          <div className="h-4 w-28 rounded bg-[var(--cream)]" />
          <div className="mt-4 space-y-3">
            <div className="h-3 w-full rounded bg-[var(--cream)]" />
            <div className="h-3 w-5/6 rounded bg-[var(--cream)]" />
            <div className="h-3 w-2/3 rounded bg-[var(--cream)]" />
          </div>
        </div>
        <div className="dash-card h-52 p-5">
          <div className="h-4 w-32 rounded bg-[var(--cream)]" />
          <div className="mt-4 space-y-3">
            <div className="h-3 w-full rounded bg-[var(--cream)]" />
            <div className="h-3 w-4/5 rounded bg-[var(--cream)]" />
            <div className="h-3 w-1/2 rounded bg-[var(--cream)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

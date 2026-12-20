"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PhaseShell } from "./PhaseShell";
import { IncompleteState } from "./IncompleteState";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Monitor,
  Moon,
  Shuffle,
  Smartphone,
  Sparkles,
  Sun,
} from "lucide-react";
import type { RankedLead } from "@/lib/types";
import { buildPrompt, demoSiteHtml } from "@/lib/buildPrompt";
import {
  type LayoutArchetype,
  getAllArchetypes,
  getArchetypeById,
  getDefaultArchetypeForLead,
  pickShuffledArchetype,
} from "@/lib/demoArchetypes";
import {
  type DesignStyle,
  getAllDesignStyles,
  getDefaultStyleForLead,
  getRecommendedStyles,
  getStyleById,
  pickShuffledStyle,
} from "@/lib/designStyles";
import { toast } from "sonner";

const PLATFORMS = [
  { id: "lovable", label: "Lovable", url: "https://lovable.dev" },
  { id: "claude-code", label: "Claude Code", url: "https://claude.com/claude-code" },
  { id: "bolt", label: "Bolt.new", url: "https://bolt.new" },
  { id: "codex", label: "Codex", url: "https://chat.openai.com" },
];

type ScopeFilter = "recommended" | "all";
type ModeFilter = "all" | "light" | "dark";
type PreviewViewport = "desktop" | "mobile";

function ArchetypeWireframe({ archetype }: { archetype: LayoutArchetype }) {
  const kind = archetype.heroKind;
  const id = archetype.id;

  if (kind === "split" || id === "editorial-split") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-muted/30 p-1.5 flex flex-col gap-1 overflow-hidden" aria-hidden="true">
        <div className="flex items-center justify-between">
          <span className="h-1 w-6 rounded-full bg-foreground/45" />
          <span className="h-1 w-4 rounded-full bg-foreground/25" />
        </div>
        <div className="grid grid-cols-5 gap-1 flex-1">
          <div className="col-span-3 flex flex-col justify-center gap-1">
            <span className="h-1.5 w-full rounded-sm bg-foreground/65" />
            <span className="h-1 w-4/5 rounded-sm bg-foreground/25" />
            <span className="h-2 w-6 rounded-sm bg-primary/70 mt-0.5" />
          </div>
          <div className="col-span-2 rounded-sm bg-foreground/15 border border-foreground/15" />
        </div>
      </div>
    );
  }

  if (kind === "full-bleed" || id === "full-bleed-immersive") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-foreground/85 p-1.5 flex flex-col justify-between overflow-hidden" aria-hidden="true">
        <div className="flex justify-center">
          <span className="h-1 w-8 rounded-full bg-background/50" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="h-1.5 w-3/4 rounded-sm bg-background/90" />
          <span className="h-2 w-8 rounded-full bg-primary" />
        </div>
        <div className="grid grid-cols-3 gap-1">
          <span className="h-1 rounded-sm bg-background/30" />
          <span className="h-1 rounded-sm bg-background/30" />
          <span className="h-1 rounded-sm bg-background/30" />
        </div>
      </div>
    );
  }

  if (kind === "compact-tabs" || id === "menu-first") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-muted/30 p-1.5 flex flex-col gap-1 overflow-hidden" aria-hidden="true">
        <div className="flex items-center justify-between">
          <span className="h-1.5 w-10 rounded-sm bg-foreground/60" />
          <span className="h-1.5 w-4 rounded-sm bg-primary/70" />
        </div>
        <div className="flex gap-1">
          <span className="h-2 w-6 rounded-sm bg-primary/75" />
          <span className="h-2 w-6 rounded-sm bg-foreground/15" />
          <span className="h-2 w-6 rounded-sm bg-foreground/15" />
        </div>
        <div className="grid grid-cols-2 gap-1 flex-1">
          <span className="rounded-sm bg-background border border-border/70" />
          <span className="rounded-sm bg-background border border-border/70" />
        </div>
      </div>
    );
  }

  if (kind === "trust-card" || id === "trust-first") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-muted/30 p-1.5 flex flex-col gap-1 overflow-hidden" aria-hidden="true">
        <div className="grid grid-cols-5 gap-1 flex-1">
          <div className="col-span-3 flex flex-col justify-center gap-1">
            <span className="h-1.5 w-5/6 rounded-sm bg-foreground/65" />
            <span className="h-2 w-7 rounded-sm bg-primary/75" />
          </div>
          <div className="col-span-2 rounded-sm bg-background border border-primary/40 p-1 flex flex-col justify-between">
            <span className="h-1.5 w-4 rounded-sm bg-amber-500/80" />
            <span className="h-1 w-full rounded-sm bg-foreground/25" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1">
          <span className="h-1.5 rounded-sm bg-foreground/15" />
          <span className="h-1.5 rounded-sm bg-foreground/15" />
          <span className="h-1.5 rounded-sm bg-foreground/15" />
        </div>
      </div>
    );
  }

  if (kind === "masonry" || id === "gallery-wall") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-muted/30 p-1.5 flex flex-col gap-1 overflow-hidden" aria-hidden="true">
        <div className="flex items-center justify-between">
          <span className="h-1 w-8 rounded-full bg-foreground/55" />
          <span className="h-1.5 w-4 rounded-sm bg-primary/70" />
        </div>
        <div className="grid grid-cols-3 gap-1 flex-1 items-stretch">
          <div className="flex flex-col gap-1">
            <span className="flex-[2] rounded-sm bg-foreground/20" />
            <span className="flex-1 rounded-sm bg-foreground/10" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex-1 rounded-sm bg-foreground/10" />
            <span className="flex-[2] rounded-sm bg-foreground/25" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex-[3] rounded-sm bg-foreground/18" />
          </div>
        </div>
      </div>
    );
  }

  if (kind === "offer-banner" || id === "offer-led") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-muted/30 p-1.5 flex flex-col gap-1 overflow-hidden" aria-hidden="true">
        <span className="h-2 w-full rounded-sm bg-primary/80" />
        <div className="flex flex-col items-center gap-0.5 py-0.5">
          <span className="h-1.5 w-2/3 rounded-sm bg-foreground/65" />
          <span className="h-2 w-10 rounded-full bg-primary/70" />
        </div>
        <div className="grid grid-cols-2 gap-1 flex-1">
          <span className="rounded-sm bg-background border border-border/70" />
          <span className="rounded-sm bg-background border border-border/70" />
        </div>
      </div>
    );
  }

  if (kind === "heritage" || id === "story-heritage") {
    return (
      <div className="h-14 w-full rounded-md border border-border/80 bg-muted/30 p-1.5 flex flex-col items-center justify-between overflow-hidden" aria-hidden="true">
        <span className="h-1 w-10 rounded-full bg-foreground/50" />
        <span className="w-full border-t border-foreground/20" />
        <span className="h-1.5 w-3/4 rounded-sm bg-foreground/65" />
        <div className="w-4/5 h-4 rounded-sm bg-foreground/15 border border-foreground/15" />
        <span className="h-1 w-1/2 rounded-full bg-primary/65" />
      </div>
    );
  }

  return (
    <div className="h-14 w-full rounded-md border border-foreground/30 bg-background p-1.5 flex flex-col gap-1 overflow-hidden" aria-hidden="true">
      <div className="flex items-center justify-between border-b border-foreground/20 pb-0.5">
        <span className="h-1 w-7 bg-foreground/70" />
        <span className="h-1 w-3 bg-primary" />
      </div>
      <div className="grid grid-cols-3 gap-1 flex-1">
        <div className="col-span-2 border-r border-foreground/20 pr-1 flex flex-col justify-between">
          <span className="h-2.5 w-full bg-foreground/80" />
          <span className="h-1 w-3/4 bg-foreground/30" />
        </div>
        <div className="flex flex-col justify-between">
          <span className="h-2 w-full bg-primary/70" />
          <span className="h-2 w-full border border-foreground/25" />
        </div>
      </div>
    </div>
  );
}

function ArchetypeCard({
  archetype,
  selected,
  onSelect,
}: {
  archetype: LayoutArchetype;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`text-left rounded-xl border p-2.5 transition-all flex flex-col gap-2 bg-card hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected
          ? "border-primary ring-2 ring-primary/20 bg-primary/[0.02]"
          : "border-border"
      }`}
    >
      <ArchetypeWireframe archetype={archetype} />
      <div className="flex items-start justify-between gap-1.5 min-w-0">
        <span className="font-medium text-xs text-foreground leading-tight truncate">
          {archetype.name}
        </span>
        {selected && (
          <span
            className="inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground shrink-0"
            aria-label="Selected archetype"
          >
            <Check className="size-2.5" strokeWidth={2.5} />
          </span>
        )}
      </div>
      <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
        {archetype.tagline}
      </p>
    </button>
  );
}

function StyleSwatchPreview({ style }: { style: DesignStyle }) {
  const vars = {
    "--sw-bg": style.tokens.bg,
    "--sw-surface": style.tokens.surface,
    "--sw-ink": style.tokens.ink,
    "--sw-muted": style.tokens.muted,
    "--sw-accent": style.tokens.accent,
    "--sw-on-accent": style.tokens.onAccent,
    "--sw-border": style.tokens.border,
    "--sw-radius": style.radius,
  } as CSSProperties;

  return (
    <div
      style={{
        ...vars,
        backgroundColor: "var(--sw-bg)",
        borderColor: "var(--sw-border)",
      }}
      className="h-20 w-full rounded-md border p-2.5 flex flex-col justify-between overflow-hidden"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="h-1.5 w-10 rounded-full"
          style={{ backgroundColor: "var(--sw-ink)" }}
        />
        <span
          className="h-3.5 px-1.5 inline-flex items-center text-[8px] font-semibold leading-none"
          style={{
            backgroundColor: "var(--sw-accent)",
            color: "var(--sw-on-accent)",
            borderRadius: "var(--sw-radius)",
          }}
        >
          CTA
        </span>
      </div>
      <div className="space-y-1">
        <div
          className="h-2 w-3/4 rounded-full"
          style={{ backgroundColor: "var(--sw-ink)" }}
        />
        <div
          className="h-1.5 w-1/2 rounded-full opacity-75"
          style={{ backgroundColor: "var(--sw-muted)" }}
        />
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <div
          className="h-4 border"
          style={{
            backgroundColor: "var(--sw-surface)",
            borderColor: "var(--sw-border)",
            borderRadius: "var(--sw-radius)",
          }}
        />
        <div
          className="h-4 border"
          style={{
            backgroundColor: "var(--sw-surface)",
            borderColor: "var(--sw-border)",
            borderRadius: "var(--sw-radius)",
          }}
        />
      </div>
    </div>
  );
}

function StyleCard({
  style,
  selected,
  onSelect,
}: {
  style: DesignStyle;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`text-left rounded-xl border p-3 transition-all flex flex-col gap-2.5 bg-card hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected
          ? "border-primary ring-2 ring-primary/20 bg-primary/[0.02]"
          : "border-border"
      }`}
    >
      <StyleSwatchPreview style={style} />

      <div className="flex items-start justify-between gap-2 min-w-0">
        <span className="font-medium text-sm text-foreground leading-tight truncate">
          {style.name}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <Badge variant={style.mode === "dark" ? "secondary" : "outline"} className="text-[10px] px-1.5 h-4">
            {style.mode === "dark" ? <Moon className="size-2.5 mr-0.5" /> : <Sun className="size-2.5 mr-0.5" />}
            {style.mode === "dark" ? "Dark" : "Light"}
          </Badge>
          {selected && (
            <span
              className="inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
              aria-label="Selected style"
            >
              <Check className="size-2.5" strokeWidth={2.5} />
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1" aria-label="Style palette">
          {style.palette.slice(0, 5).map((hex, i) => (
            <span
              key={`${style.id}-pal-${i}`}
              className="size-3 rounded-full border border-black/15 shrink-0"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
        </div>
        <span className="text-[11px] text-muted-foreground truncate">
          {style.fonts.join(" · ")}
        </span>
      </div>

      {style.moodTags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {style.moodTags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground leading-none"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}

export function Phase4Build({
  selected,
  selectedStyleId,
  onSelectStyle,
  selectedArchetypeId,
  onSelectArchetype,
  onNext,
  onPrev,
  embedded = false,
  onCopied,
}: {
  selected: RankedLead | null;
  selectedStyleId?: string;
  onSelectStyle?: (styleId: string) => void;
  selectedArchetypeId?: string;
  onSelectArchetype?: (archetypeId: string) => void;
  onNext: () => void;
  onPrev: () => void;
  embedded?: boolean;
  onCopied?: () => void;
}) {
  const [platform, setPlatform] = useState("lovable");
  const [localStyles, setLocalStyles] = useState<Record<string, string>>({});
  const [localArchetypes, setLocalArchetypes] = useState<Record<string, string>>({});
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("recommended");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>("desktop");
  const [typed, setTyped] = useState("");
  const [building, setBuilding] = useState(false);

  const localStyleId = selected ? localStyles[selected.id] : undefined;
  const localArchetypeId = selected ? localArchetypes[selected.id] : undefined;

  const defaultStyle = useMemo(
    () => (selected ? getDefaultStyleForLead(selected.id, selected.category) : null),
    [selected],
  );

  const activeStyle = useMemo(() => {
    if (!selected || !defaultStyle) return null;
    return getStyleById(selectedStyleId ?? localStyleId) ?? defaultStyle;
  }, [selected, defaultStyle, selectedStyleId, localStyleId]);

  const isCustomStyle = Boolean(
    activeStyle &&
      defaultStyle &&
      (selectedStyleId ?? localStyleId) &&
      getStyleById(selectedStyleId ?? localStyleId) &&
      activeStyle.id !== defaultStyle.id,
  );

  const allArchetypes = useMemo(() => getAllArchetypes(), []);

  const defaultArchetype = useMemo(
    () => (selected ? getDefaultArchetypeForLead(selected.id) : null),
    [selected],
  );

  const activeArchetype = useMemo(() => {
    if (!selected || !defaultArchetype) return null;
    return getArchetypeById(selectedArchetypeId ?? localArchetypeId) ?? defaultArchetype;
  }, [selected, defaultArchetype, selectedArchetypeId, localArchetypeId]);

  const isCustomArchetype = Boolean(
    activeArchetype &&
      defaultArchetype &&
      (selectedArchetypeId ?? localArchetypeId) &&
      getArchetypeById(selectedArchetypeId ?? localArchetypeId) &&
      activeArchetype.id !== defaultArchetype.id,
  );

  const allStyles = useMemo(() => getAllDesignStyles(), []);
  const recommendedStyles = useMemo(
    () => (selected ? getRecommendedStyles(selected.category) : []),
    [selected],
  );

  const filteredStyles = useMemo(() => {
    const base =
      scopeFilter === "recommended" && recommendedStyles.length > 0
        ? recommendedStyles
        : allStyles;
    if (modeFilter === "all") return base;
    return base.filter((s) => s.mode === modeFilter);
  }, [scopeFilter, modeFilter, recommendedStyles, allStyles]);

  const prompt = useMemo(() => {
    if (!selected || !activeStyle || !activeArchetype) return "";
    return buildPrompt(selected, platform, activeStyle, activeArchetype);
  }, [selected, platform, activeStyle, activeArchetype]);

  const previewHtml = useMemo(() => {
    if (!selected || !activeStyle || !activeArchetype) return "";
    return demoSiteHtml(selected, activeStyle, activeArchetype);
  }, [selected, activeStyle, activeArchetype]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the typed prompt animation
    setTyped("");
    if (!prompt) return;
    let i = 0;
    const id = setInterval(() => {
      i += 12;
      setTyped(prompt.slice(0, i));
      if (i >= prompt.length) clearInterval(id);
    }, 10);
    return () => clearInterval(id);
  }, [prompt]);

  function selectStyle(styleId: string) {
    if (!selected) return;
    if (onSelectStyle) {
      onSelectStyle(styleId);
    } else {
      setLocalStyles((prev) => ({ ...prev, [selected.id]: styleId }));
    }
  }

  function shuffleStyle() {
    if (!selected || !activeStyle) return;
    const next = pickShuffledStyle(activeStyle.id, selected.category);
    selectStyle(next.id);
  }

  function selectArchetype(archetypeId: string) {
    if (!selected) return;
    if (onSelectArchetype) {
      onSelectArchetype(archetypeId);
    } else {
      setLocalArchetypes((prev) => ({ ...prev, [selected.id]: archetypeId }));
    }
  }

  function shuffleArchetype() {
    if (!selected || !activeArchetype) return;
    const next = pickShuffledArchetype(activeArchetype.id);
    selectArchetype(next.id);
  }

  function downloadDesignMd() {
    if (!activeStyle) return;
    const blob = new Blob([activeStyle.designMd], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeStyle.id}-DESIGN.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${activeStyle.id}-DESIGN.md`);
  }

  function copyPrompt() {
    navigator.clipboard.writeText(prompt);
    toast.success("Prompt copied. Paste into " + PLATFORMS.find((p) => p.id === platform)?.label);
    onCopied?.();
  }

  function openPlatform() {
    const url = PLATFORMS.find((p) => p.id === platform)?.url;
    if (url) window.open(url, "_blank");
  }

  function simulateBuild() {
    setBuilding(true);
    setTimeout(() => {
      setBuilding(false);
      toast.success("Demo site ready. Preview loaded.");
    }, 1800);
  }

  if (!selected || !activeStyle || !activeArchetype) {
    return (
      <PhaseShell
        title="Phase 4 — Generate website"
        subtitle="Pick a platform. We craft a battle-tested prompt with brand, structure, sections, and SEO baked in."
        onPrev={onPrev}
        onNext={onNext}
        nextDisabled
        nextLabel="Draft outreach"
        embedded={embedded}
      >
        <IncompleteState
          title="No lead selected yet"
          description="Run scrape and audit, then pick the highest-scoring prospect in Phase 3. We'll generate a complete website prompt (Lovable / Bolt / Claude Code / Codex) plus a live preview here."
          prevPhaseLabel="Rank"
          onPrev={onPrev}
        />
      </PhaseShell>
    );
  }

  return (
    <PhaseShell
      title="Phase 4 — Generate website"
      subtitle="Pick a platform and design style. We craft a battle-tested prompt with brand, structure, sections, and SEO baked in."
      onPrev={onPrev}
      onNext={onNext}
      nextLabel="Draft outreach"
      embedded={embedded}
    >
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Selected lead</div>
          <div className="font-display text-2xl mt-1">{selected.name}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{selected.address}</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={platform} onValueChange={(v) => v && setPlatform(v)}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PLATFORMS.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={openPlatform}><ExternalLink className="h-4 w-4 mr-2" /> Open</Button>
          <Button onClick={copyPrompt}><Copy className="h-4 w-4 mr-2" /> Copy prompt</Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader className="border-b border-border/60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Layout archetype
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">{activeArchetype.name}</CardTitle>
                <Badge variant={isCustomArchetype ? "default" : "secondary"}>
                  {isCustomArchetype ? "Custom" : "Auto-matched"}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">{activeArchetype.tagline}</div>
            </div>

            <Button type="button" variant="outline" size="sm" onClick={shuffleArchetype}>
              <Shuffle className="h-3.5 w-3.5 mr-1.5" />
              Shuffle layout
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {allArchetypes.map((archetype) => (
              <ArchetypeCard
                key={archetype.id}
                archetype={archetype}
                selected={archetype.id === activeArchetype.id}
                onSelect={() => selectArchetype(archetype.id)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader className="border-b border-border/60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Design style
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">{activeStyle.name}</CardTitle>
                <Badge variant={isCustomStyle ? "default" : "secondary"}>
                  {isCustomStyle ? "Custom" : "Auto-matched"}
                </Badge>
                <div className="flex items-center gap-1 ml-1" aria-label="Active style palette">
                  {activeStyle.palette.slice(0, 5).map((hex, i) => (
                    <span
                      key={`active-pal-${i}`}
                      className="size-3 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                {activeStyle.fonts.join(" · ")} · {activeStyle.mode === "dark" ? "Dark" : "Light"} mode
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button type="button" variant="outline" size="sm" onClick={shuffleStyle}>
                <Shuffle className="h-3.5 w-3.5 mr-1.5" />
                Shuffle style
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={downloadDesignMd}>
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Download DESIGN.md
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
              <Button
                type="button"
                size="xs"
                variant={scopeFilter === "recommended" ? "default" : "ghost"}
                onClick={() => setScopeFilter("recommended")}
              >
                Recommended ({selected.category})
              </Button>
              <Button
                type="button"
                size="xs"
                variant={scopeFilter === "all" ? "default" : "ghost"}
                onClick={() => setScopeFilter("all")}
              >
                All styles ({allStyles.length})
              </Button>
            </div>

            <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
              {(["all", "light", "dark"] as const).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  size="xs"
                  variant={modeFilter === mode ? "default" : "ghost"}
                  onClick={() => setModeFilter(mode)}
                >
                  {mode === "all" ? "All" : mode === "light" ? "Light" : "Dark"}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filteredStyles.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
              <p>No {modeFilter === "all" ? "" : `${modeFilter} `}styles matched for this filter.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setScopeFilter("all");
                  setModeFilter("all");
                }}
              >
                Show all styles
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {filteredStyles.map((style) => (
                <StyleCard
                  key={style.id}
                  style={style}
                  selected={style.id === activeStyle.id}
                  onSelect={() => selectStyle(style.id)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Generated prompt</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs leading-relaxed whitespace-pre-wrap font-mono bg-muted/30 rounded-md p-4 max-h-[520px] overflow-y-auto border border-border">
              {typed}<span className="animate-pulse">▌</span>
            </pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
            <CardTitle>Live preview</CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5"
                role="group"
                aria-label="Preview viewport"
              >
                <Button
                  type="button"
                  size="xs"
                  aria-pressed={previewViewport === "desktop"}
                  variant={previewViewport === "desktop" ? "default" : "ghost"}
                  onClick={() => setPreviewViewport("desktop")}
                >
                  <Monitor className="h-3 w-3 mr-1" />
                  Desktop
                </Button>
                <Button
                  type="button"
                  size="xs"
                  aria-pressed={previewViewport === "mobile"}
                  variant={previewViewport === "mobile" ? "default" : "ghost"}
                  onClick={() => setPreviewViewport("mobile")}
                >
                  <Smartphone className="h-3 w-3 mr-1" />
                  Mobile (375px)
                </Button>
              </div>
              <Button size="sm" variant="outline" onClick={simulateBuild} disabled={building}>
                {building ? <><Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" /> Building</> : <><Sparkles className="h-3.5 w-3.5 mr-2" /> Build site</>}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div
              className={`rounded-lg overflow-hidden border border-border h-[520px] transition-colors duration-200 ${
                previewViewport === "mobile" ? "flex justify-center bg-muted/40 p-3" : ""
              }`}
              style={previewViewport === "desktop" ? { backgroundColor: activeStyle.tokens.bg } : undefined}
            >
              <div
                className={
                  previewViewport === "mobile"
                    ? "w-[375px] max-w-full h-full rounded-[22px] overflow-hidden border-2 border-foreground/20 shadow-md"
                    : "w-full h-full"
                }
                style={{ backgroundColor: activeStyle.tokens.bg }}
              >
                <iframe
                  key={`${selected.id}-${activeStyle.id}-${activeArchetype.id}`}
                  title="Preview"
                  srcDoc={previewHtml}
                  className="w-full h-full border-0"
                  style={{ backgroundColor: activeStyle.tokens.bg }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PhaseShell>
  );
}

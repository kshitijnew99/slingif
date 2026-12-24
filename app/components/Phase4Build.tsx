"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PhaseShell } from "./PhaseShell";
import { IncompleteState } from "./IncompleteState";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Monitor,
  Shuffle,
  Smartphone,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { RankedLead } from "@/lib/types";
import { buildPrompt, demoSiteHtml } from "@/lib/buildPrompt";
import {
  getAllArchetypes,
  getArchetypeById,
  getDefaultArchetypeForLead,
  pickShuffledArchetype,
} from "@/lib/demoArchetypes";
import {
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

type PreviewViewport = "desktop" | "mobile";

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
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>("desktop");
  const [promptOpen, setPromptOpen] = useState(false);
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
  const otherStyles = useMemo(() => {
    const recIds = new Set(recommendedStyles.map((s) => s.id));
    return allStyles.filter((s) => !recIds.has(s.id));
  }, [allStyles, recommendedStyles]);

  const prompt = useMemo(() => {
    if (!selected || !activeStyle || !activeArchetype) return "";
    return buildPrompt(selected, platform, activeStyle, activeArchetype);
  }, [selected, platform, activeStyle, activeArchetype]);

  const previewHtml = useMemo(() => {
    if (!selected || !activeStyle || !activeArchetype) return "";
    return demoSiteHtml(selected, activeStyle, activeArchetype);
  }, [selected, activeStyle, activeArchetype]);

  useEffect(() => {
    if (!promptOpen || !prompt) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the typed prompt preview when expanded
    setTyped("");
    let i = 0;
    const id = setInterval(() => {
      i += 24;
      setTyped(prompt.slice(0, i));
      if (i >= prompt.length) clearInterval(id);
    }, 10);
    return () => clearInterval(id);
  }, [prompt, promptOpen]);

  function selectStyle(styleId: string) {
    if (!selected) return;
    if (onSelectStyle) onSelectStyle(styleId);
    else setLocalStyles((prev) => ({ ...prev, [selected.id]: styleId }));
  }

  function shuffleStyle() {
    if (!selected || !activeStyle) return;
    selectStyle(pickShuffledStyle(activeStyle.id, selected.category).id);
  }

  function selectArchetype(archetypeId: string) {
    if (!selected) return;
    if (onSelectArchetype) onSelectArchetype(archetypeId);
    else setLocalArchetypes((prev) => ({ ...prev, [selected.id]: archetypeId }));
  }

  function shuffleArchetype() {
    if (!selected || !activeArchetype) return;
    selectArchetype(pickShuffledArchetype(activeArchetype.id).id);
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
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  function simulateBuild() {
    setBuilding(true);
    setTimeout(() => {
      setBuilding(false);
      toast.success("Demo site ready. Preview loaded.");
    }, 1200);
  }

  if (!selected || !activeStyle || !activeArchetype) {
    return (
      <PhaseShell
        title="Phase 4 — Generate website"
        subtitle="Pick a platform, layout, and design style. We craft a tailored website prompt and live preview."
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
      subtitle="Switch layout and style right above the live canvas. Expand the prompt dock anytime to copy or download DESIGN.md."
      onPrev={onPrev}
      onNext={onNext}
      nextLabel="Draft outreach"
      embedded={embedded}
    >
      {/* Selected lead + platform actions */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Selected lead
          </div>
          <div className="mt-0.5 truncate font-display text-2xl text-foreground">{selected.name}</div>
          <div className="truncate text-xs text-muted-foreground">{selected.address}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={platform} onValueChange={(v) => v && setPlatform(v)}>
            <SelectTrigger className="w-[150px]" aria-label="Target builder platform">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PLATFORMS.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" onClick={openPlatform}>
            <ExternalLink className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Open
          </Button>
          <Button type="button" onClick={copyPrompt}>
            <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Copy prompt
          </Button>
        </div>
      </div>

      {/* Sticky Canvas Dock: Layout + Style + Palette + Actions right above the preview */}
      <div className="sticky top-0 z-20 mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-card/95 p-2.5 shadow-sm backdrop-blur">
        {/* Layout selector */}
        <div className="flex items-center gap-1.5">
          <label htmlFor="build-layout-select" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Layout
          </label>
          <select
            id="build-layout-select"
            value={activeArchetype.id}
            onChange={(e) => selectArchetype(e.target.value)}
            className="h-8 max-w-[180px] rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {allArchetypes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <Button type="button" size="xs" variant="outline" onClick={shuffleArchetype} aria-label="Shuffle layout">
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

        {/* Style selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <label htmlFor="build-style-select" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Style
          </label>
          <select
            id="build-style-select"
            value={activeStyle.id}
            onChange={(e) => selectStyle(e.target.value)}
            className="h-8 max-w-[210px] rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {recommendedStyles.length > 0 ? (
              <optgroup label={`Recommended for ${selected.category}`}>
                {recommendedStyles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.mode === "dark" ? "Dark" : "Light"})
                  </option>
                ))}
              </optgroup>
            ) : null}
            <optgroup label={recommendedStyles.length > 0 ? "All other styles" : "All styles"}>
              {otherStyles.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.mode === "dark" ? "Dark" : "Light"})
                </option>
              ))}
            </optgroup>
          </select>
          <div className="hidden items-center gap-1 sm:flex" aria-label="Active style palette">
            {activeStyle.palette.slice(0, 5).map((hex, i) => (
              <span
                key={`dock-pal-${i}`}
                className="size-3 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
          <Button type="button" size="xs" variant="outline" onClick={shuffleStyle} aria-label="Shuffle style">
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        {/* Right dock controls */}
        <div className="ms-auto flex flex-wrap items-center gap-1.5">
          <div
            className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5"
            role="group"
            aria-label="Preview viewport"
          >
            <Button
              type="button"
              size="xs"
              aria-pressed={previewViewport === "desktop"}
              aria-label="Desktop preview"
              variant={previewViewport === "desktop" ? "default" : "ghost"}
              onClick={() => setPreviewViewport("desktop")}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="xs"
              aria-pressed={previewViewport === "mobile"}
              aria-label="Mobile 375px preview"
              variant={previewViewport === "mobile" ? "default" : "ghost"}
              onClick={() => setPreviewViewport("mobile")}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
          <Button type="button" size="xs" variant="outline" onClick={downloadDesignMd}>
            <Download className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            DESIGN.md
          </Button>
          <Button type="button" size="xs" variant="outline" onClick={simulateBuild} disabled={building}>
            {building ? (
              <>
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Building
              </>
            ) : (
              <>
                <Sparkles className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Rebuild
              </>
            )}
          </Button>
          <Button
            type="button"
            size="xs"
            variant={promptOpen ? "default" : "outline"}
            aria-expanded={promptOpen}
            onClick={() => setPromptOpen((v) => !v)}
          >
            <Terminal className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            {promptOpen ? "Hide prompt" : "Show prompt"}
            {promptOpen ? (
              <ChevronUp className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Full-width Live Preview Canvas */}
      <Card className="mb-3 overflow-hidden">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/60 py-2.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <CardTitle className="text-sm">Live preview</CardTitle>
            <Badge variant={isCustomArchetype ? "default" : "secondary"} className="text-[10px]">
              {activeArchetype.name}
            </Badge>
            <Badge variant={isCustomStyle ? "default" : "secondary"} className="text-[10px]">
              {activeStyle.name} · {activeStyle.mode === "dark" ? "Dark" : "Light"}
            </Badge>
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              {activeStyle.fonts.join(" · ")}
            </span>
          </div>
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {previewViewport === "mobile" ? "375px mobile frame" : "Desktop canvas"}
          </span>
        </CardHeader>
        <CardContent className="p-2.5">
          <div
            className={`h-[600px] overflow-hidden rounded-lg border border-border transition-colors duration-200 ${
              previewViewport === "mobile" ? "flex justify-center bg-muted/40 p-3" : ""
            }`}
            style={previewViewport === "desktop" ? { backgroundColor: activeStyle.tokens.bg } : undefined}
          >
            <div
              className={
                previewViewport === "mobile"
                  ? "h-full w-[375px] max-w-full overflow-hidden rounded-[22px] border-2 border-foreground/20 shadow-md"
                  : "h-full w-full"
              }
              style={{ backgroundColor: activeStyle.tokens.bg }}
            >
              <iframe
                key={`${selected.id}-${activeStyle.id}-${activeArchetype.id}`}
                title="Live demo preview"
                sandbox="allow-scripts"
                srcDoc={previewHtml}
                className="h-full w-full border-0"
                style={{ backgroundColor: activeStyle.tokens.bg }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Collapsible Generated Prompt Drawer */}
      {promptOpen ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/60 py-2.5">
            <CardTitle className="text-sm">Generated prompt ({PLATFORMS.find((p) => p.id === platform)?.label})</CardTitle>
            <div className="flex items-center gap-1.5">
              <Button type="button" size="xs" variant="outline" onClick={downloadDesignMd}>
                <Download className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Download DESIGN.md
              </Button>
              <Button type="button" size="xs" onClick={copyPrompt}>
                <Copy className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Copy prompt
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3">
            <pre className="max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-md border border-border bg-muted/30 p-4 font-mono text-xs leading-relaxed">
              {typed || prompt}
              {typed.length < prompt.length ? <span className="animate-pulse">▌</span> : null}
            </pre>
          </CardContent>
        </Card>
      ) : null}
    </PhaseShell>
  );
}

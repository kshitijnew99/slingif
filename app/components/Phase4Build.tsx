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
  Globe,
  Loader2,
  Monitor,
  RotateCcw,
  Shuffle,
  Smartphone,
  Sparkles,
  Terminal,
  Trash2,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import type { RankedLead } from "@/lib/types";
import type { DemoCustomCopy } from "@/lib/demoTypes";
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

type DemoQuotaState = {
  publishedCount: number;
  maxPublishedDemos: number;
  aiUsed: number;
  aiLimit: number;
  aiEnabled: boolean;
  demoWatermark: boolean;
  plan: string;
};

type PublishedDemoEntry = {
  slug: string;
  url: string;
  leadId: string;
};

export function Phase4Build({
  selected,
  selectedStyleId,
  onSelectStyle,
  selectedArchetypeId,
  onSelectArchetype,
  initialDemoUrl,
  onDemoPublished,
  onDemoUnpublished,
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
  initialDemoUrl?: string;
  onDemoPublished?: (url: string, slug: string) => void;
  onDemoUnpublished?: () => void;
  onNext: () => void;
  onPrev: () => void;
  embedded?: boolean;
  onCopied?: () => void;
}) {
  const [platform, setPlatform] = useState("lovable");
  const [localStyles, setLocalStyles] = useState<Record<string, string>>({});
  const [localArchetypes, setLocalArchetypes] = useState<Record<string, string>>({});
  const [customCopyByLead, setCustomCopyByLead] = useState<Record<string, DemoCustomCopy>>({});
  const [customSiteByLead, setCustomSiteByLead] = useState<
    Record<string, { html: string; macroName: string; variantSeed: number }>
  >({});
  const [publishedByLead, setPublishedByLead] = useState<Record<string, PublishedDemoEntry>>({});
  const [quota, setQuota] = useState<DemoQuotaState>({
    publishedCount: 0,
    maxPublishedDemos: 1,
    aiUsed: 0,
    aiLimit: 3,
    aiEnabled: false,
    demoWatermark: true,
    plan: "free",
  });
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>("desktop");
  const [promptOpen, setPromptOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [generating, setGenerating] = useState(false);
  const [buildingCustom, setBuildingCustom] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/demos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || typeof data !== "object") return;
        const d = data as {
          demos?: PublishedDemoEntry[];
          publishedCount?: number;
          maxPublishedDemos?: number;
          aiUsed?: number;
          aiLimit?: number;
          aiEnabled?: boolean;
          demoWatermark?: boolean;
          plan?: string;
        };
        if (Array.isArray(d.demos)) {
          const map: Record<string, PublishedDemoEntry> = {};
          for (const item of d.demos) {
            if (item?.leadId && item?.slug && item?.url) map[item.leadId] = item;
          }
          setPublishedByLead(map);
        }
        setQuota((prev) => ({
          publishedCount: typeof d.publishedCount === "number" ? d.publishedCount : prev.publishedCount,
          maxPublishedDemos: typeof d.maxPublishedDemos === "number" ? d.maxPublishedDemos : prev.maxPublishedDemos,
          aiUsed: typeof d.aiUsed === "number" ? d.aiUsed : prev.aiUsed,
          aiLimit: typeof d.aiLimit === "number" ? d.aiLimit : prev.aiLimit,
          aiEnabled: Boolean(d.aiEnabled),
          demoWatermark: typeof d.demoWatermark === "boolean" ? d.demoWatermark : prev.demoWatermark,
          plan: typeof d.plan === "string" ? d.plan : prev.plan,
        }));
      })
      .catch(() => {
        // Keep local defaults if offline or signed out in demo preview.
      });
    return () => {
      active = false;
    };
  }, []);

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

  const activeCustomCopy = selected ? customCopyByLead[selected.id] ?? null : null;
  const activeCustomSite = selected ? customSiteByLead[selected.id] ?? null : null;
  const activePublished = selected ? publishedByLead[selected.id] ?? null : null;
  const activeDemoUrl = activePublished?.url || (selected && initialDemoUrl ? initialDemoUrl : "");

  const prompt = useMemo(() => {
    if (!selected || !activeStyle || !activeArchetype) return "";
    return buildPrompt(selected, platform, activeStyle, activeArchetype);
  }, [selected, platform, activeStyle, activeArchetype]);

  const previewHtml = useMemo(() => {
    if (!selected || !activeStyle || !activeArchetype) return "";
    if (activeCustomSite?.html) return activeCustomSite.html;
    return demoSiteHtml(selected, activeStyle, activeArchetype, {
      customCopy: activeCustomCopy,
      watermarked: quota.demoWatermark,
    });
  }, [selected, activeStyle, activeArchetype, activeCustomCopy, activeCustomSite, quota.demoWatermark]);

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

  function downloadDemoHtml() {
    if (!selected || !previewHtml) return;
    const slug = selected.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "demo-site";
    const blob = new Blob([previewHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug}-demo.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Downloaded standalone multi-page HTML");
  }

  function copyDemoUrl(url: string) {
    navigator.clipboard.writeText(url);
    toast.success("Live demo link copied");
  }

  async function generateWithAi() {
    if (!selected) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/demos/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lead: selected }),
      });
      const json = (await res.json()) as {
        error?: string;
        copy?: DemoCustomCopy;
        recommendedStyleId?: string;
        recommendedArchetypeId?: string;
        mode?: "ai" | "smart-fallback";
        aiUsed?: number;
        aiLimit?: number;
        aiEnabled?: boolean;
      };
      if (!res.ok) {
        toast.error(json.error ?? "Could not generate copy right now.");
        return;
      }
      if (json.copy) {
        setCustomCopyByLead((prev) => ({ ...prev, [selected.id]: json.copy! }));
      }
      if (json.recommendedStyleId) selectStyle(json.recommendedStyleId);
      if (json.recommendedArchetypeId) selectArchetype(json.recommendedArchetypeId);
      setQuota((prev) => ({
        ...prev,
        aiUsed: typeof json.aiUsed === "number" ? json.aiUsed : prev.aiUsed,
        aiLimit: typeof json.aiLimit === "number" ? json.aiLimit : prev.aiLimit,
        aiEnabled: typeof json.aiEnabled === "boolean" ? json.aiEnabled : prev.aiEnabled,
      }));
      toast.success(
        json.mode === "ai"
          ? "AI tailored copy, style & layout applied."
          : "Smart niche copy, style & layout applied.",
      );
    } catch {
      toast.error("Could not reach the server to generate copy.");
    } finally {
      setGenerating(false);
    }
  }

  async function publishDemo() {
    if (!selected || !activeStyle || !activeArchetype) return;
    setPublishing(true);
    try {
      const res = await fetch("/api/demos/publish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead: selected,
          styleId: activeStyle.id,
          archetypeId: activeArchetype.id,
          customCopy: activeCustomCopy,
          customHtml: activeCustomSite?.html ?? null,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        slug?: string;
        url?: string;
        publishedCount?: number;
        maxPublishedDemos?: number;
        updatedExisting?: boolean;
      };
      if (!res.ok || !json.slug || !json.url) {
        toast.error(json.error ?? "Could not publish demo.");
        return;
      }
      setPublishedByLead((prev) => ({
        ...prev,
        [selected.id]: { slug: json.slug!, url: json.url!, leadId: selected.id },
      }));
      setQuota((prev) => ({
        ...prev,
        publishedCount: typeof json.publishedCount === "number" ? json.publishedCount : prev.publishedCount,
        maxPublishedDemos:
          typeof json.maxPublishedDemos === "number" ? json.maxPublishedDemos : prev.maxPublishedDemos,
      }));
      onDemoPublished?.(json.url, json.slug);
      toast.success(
        json.updatedExisting
          ? "Live demo updated — Outreach link is already synced!"
          : "Live demo published & added to Outreach!",
      );
    } catch {
      toast.error("Could not reach the server to publish demo.");
    } finally {
      setPublishing(false);
    }
  }

  async function unpublishDemo() {
    if (!selected || !activePublished) return;
    setUnpublishing(true);
    try {
      const res = await fetch(`/api/demos/${encodeURIComponent(activePublished.slug)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Could not unpublish demo.");
        return;
      }
      setPublishedByLead((prev) => {
        const next = { ...prev };
        delete next[selected.id];
        return next;
      });
      setQuota((prev) => ({
        ...prev,
        publishedCount: Math.max(0, prev.publishedCount - 1),
      }));
      onDemoUnpublished?.();
      toast.success("Demo unpublished.");
    } catch {
      toast.error("Could not reach the server to unpublish.");
    } finally {
      setUnpublishing(false);
    }
  }

  function resetCustomCopy() {
    if (!selected) return;
    setCustomCopyByLead((prev) => {
      const next = { ...prev };
      delete next[selected.id];
      return next;
    });
    toast.success("Reset to default lead copy");
  }

  async function buildCustomSite(nextVariant = false) {
    if (!selected || !activeStyle || !activeArchetype) return;
    const prevSeed = customSiteByLead[selected.id]?.variantSeed ?? -1;
    const variantSeed = nextVariant ? prevSeed + 1 : prevSeed >= 0 ? prevSeed + 1 : 0;
    setBuildingCustom(true);
    try {
      const res = await fetch("/api/demos/build-custom", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead: selected,
          styleId: activeStyle.id,
          archetypeId: activeArchetype.id,
          customCopy: activeCustomCopy,
          variantSeed,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        html?: string;
        macrostructure?: { id: string; name: string };
        variantSeed?: number;
        aiUsed?: number;
        aiLimit?: number;
      };
      if (!res.ok || !json.html) {
        toast.error(json.error ?? "Could not build custom AI site.");
        return;
      }
      const macroName = json.macrostructure?.name ?? "Bespoke";
      setCustomSiteByLead((prev) => ({
        ...prev,
        [selected.id]: {
          html: json.html!,
          macroName,
          variantSeed: typeof json.variantSeed === "number" ? json.variantSeed : variantSeed,
        },
      }));
      setQuota((prev) => ({
        ...prev,
        aiUsed: typeof json.aiUsed === "number" ? json.aiUsed : prev.aiUsed,
        aiLimit: typeof json.aiLimit === "number" ? json.aiLimit : prev.aiLimit,
        aiEnabled: true,
      }));
      toast.success(`Custom ${macroName} site built with Gemini + Hallmark rules!`);
    } catch {
      toast.error("Could not reach the server to build custom site.");
    } finally {
      setBuildingCustom(false);
    }
  }

  function resetCustomSite() {
    if (!selected) return;
    setCustomSiteByLead((prev) => {
      const next = { ...prev };
      delete next[selected.id];
      return next;
    });
    toast.success("Switched back to fast template preview");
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
          <Button type="button" variant="outline" onClick={copyPrompt}>
            <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Copy prompt
          </Button>
          <Button type="button" variant="secondary" onClick={() => buildCustomSite(Boolean(activeCustomSite))} disabled={buildingCustom}>
            {buildingCustom ? (
              <>
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                Designing…
              </>
            ) : (
              <>
                <Wand2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {activeCustomSite ? "Re-roll AI Site" : "Build Custom AI Site"}
              </>
            )}
          </Button>
          <Button type="button" onClick={publishDemo} disabled={publishing}>
            {publishing ? (
              <>
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                Publishing
              </>
            ) : (
              <>
                <Globe className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {activeDemoUrl ? "Update live demo" : "Publish demo"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Live Demo Publish Status & Quota Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {activeDemoUrl ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <Globe className="h-3 w-3" aria-hidden="true" />
                Live
              </span>
              <a
                href={activeDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="max-w-[280px] truncate font-mono text-[11px] font-medium text-foreground underline underline-offset-2 hover:text-primary"
              >
                {activeDemoUrl}
              </a>
              <Button type="button" size="xs" variant="outline" onClick={() => copyDemoUrl(activeDemoUrl)}>
                <Copy className="mr-1 h-3 w-3" aria-hidden="true" />
                Copy link
              </Button>
              <a
                href={activeDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-6 items-center rounded-md border border-border bg-background px-2 text-[11px] font-medium hover:bg-muted"
              >
                Open
                <ExternalLink className="ml-1 h-3 w-3" aria-hidden="true" />
              </a>
              {activePublished ? (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={unpublishDemo}
                  disabled={unpublishing}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="mr-1 h-3 w-3" aria-hidden="true" />
                  Unpublish
                </Button>
              ) : null}
            </>
          ) : (
            <span className="text-muted-foreground">
              Click <strong className="text-foreground">Publish demo</strong> to host a 5-page shareable link that auto-fills straight into Outreach.
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            Demos {quota.publishedCount}/{quota.maxPublishedDemos}
          </span>
          {quota.aiEnabled ? (
            <span className="rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              AI {quota.aiUsed}/{quota.aiLimit}
            </span>
          ) : null}
          {quota.publishedCount >= quota.maxPublishedDemos && !activePublished ? (
            <Link
              href="/app/settings/billing"
              className="font-semibold text-primary underline underline-offset-2"
            >
              Upgrade
            </Link>
          ) : null}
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
          <Button type="button" size="xs" variant="outline" onClick={downloadDemoHtml}>
            <Download className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            HTML
          </Button>
          <Button type="button" size="xs" variant="outline" onClick={downloadDesignMd}>
            <Download className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            DESIGN.md
          </Button>
          <Button type="button" size="xs" variant="outline" onClick={generateWithAi} disabled={generating}>
            {generating ? (
              <>
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Tailoring
              </>
            ) : (
              <>
                <Sparkles className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                {quota.aiEnabled ? "AI Tailor" : "Smart Tailor"}
              </>
            )}
          </Button>
          {activeCustomCopy ? (
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={resetCustomCopy}
              aria-label="Reset tailored copy"
              title="Reset tailored copy"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : null}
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
            <Badge variant="outline" className="text-[10px]">
              5 pages
            </Badge>
            {activeCustomSite ? (
              <>
                <Badge variant="default" className="text-[10px]">
                  AI Bespoke · {activeCustomSite.macroName}
                </Badge>
                <button
                  type="button"
                  onClick={resetCustomSite}
                  className="text-[11px] font-medium text-muted-foreground underline hover:text-foreground"
                >
                  Use template
                </button>
              </>
            ) : activeCustomCopy ? (
              <Badge variant="default" className="text-[10px]">
                {activeCustomCopy.generatedBy === "ai" ? "AI Tailored" : "Smart Copy"}
              </Badge>
            ) : null}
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
                key={`${selected.id}-${activeStyle.id}-${activeArchetype.id}-${activeCustomSite ? `bespoke-${activeCustomSite.variantSeed}` : activeCustomCopy?.generatedAt ?? "base"}-${quota.demoWatermark ? "wm" : "clean"}`}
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

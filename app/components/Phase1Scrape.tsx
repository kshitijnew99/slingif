"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { PhaseShell } from "./PhaseShell";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { AlertTriangle, CheckCircle2, Loader2, MapPin, Phone, Star, Globe, MessageCircle, Mail, X } from "lucide-react";
import type { Lead, SavedLeadsUpsertStats, ScrapeInput } from "@/lib/types";
import { isKnownNiche, NICHES } from "@/lib/niches";
import { toast } from "sonner";

const LeadMap = dynamic(() => import("./LeadMap"), { ssr: false });

type ScrapeApiResponse = {
  leads?: Lead[];
  source?: "live" | "demo";
  runId?: string | null;
  country?: string;
  planAtTime?: string;
  savedStats?: SavedLeadsUpsertStats | null;
  error?: string;
  code?: string;
};

export function Phase1Scrape({
  leads,
  onNext,
  onPrev,
  embedded = false,
  defaults,
  onScraped,
}: {
  leads: Lead[];
  setLeads?: (l: Lead[], niche?: string, city?: string, count?: number) => void;
  onNext: () => void;
  onPrev?: () => void;
  embedded?: boolean;
  defaults?: ScrapeInput;
  onScraped?: (input: ScrapeInput) => void;
}) {
  const { commitScrapeRun, savedStats, saveError, clearSaveError } = usePipeline();
  const initial = defaults ?? { niche: "Dentist", city: "Bandra, Mumbai", count: 12 };
  const [input, setInput] = useState<ScrapeInput>(initial);
  const [nicheChoice, setNicheChoice] = useState(isKnownNiche(initial.niche) ? initial.niche : "Other");
  const [customNiche, setCustomNiche] = useState(isKnownNiche(initial.niche) ? "" : initial.niche);
  const [loading, setLoading] = useState(false);
  const [revealedLeads, setRevealedLeads] = useState<Lead[] | null>(null);
  const [lastStats, setLastStats] = useState<SavedLeadsUpsertStats | null>(null);

  const resolvedNiche = nicheChoice === "Other" ? customNiche.trim() : nicheChoice;
  const displayedLeads = revealedLeads ?? leads;
  const activeStats = lastStats ?? savedStats;

  async function runScrape() {
    if (!resolvedNiche) {
      toast.error("Choose a niche, or write one if you picked Other.");
      return;
    }
    const scrapeInput = { ...input, niche: resolvedNiche };
    setInput(scrapeInput);
    setLoading(true);
    setLastStats(null);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(scrapeInput),
      });
      const data = (await res.json()) as ScrapeApiResponse;
      if (!res.ok || !Array.isArray(data.leads)) {
        throw new Error(data.error || "The search could not be completed. Try again.");
      }

      const returnedLeads = data.leads;
      const source: "live" | "demo" = data.source === "live" ? "live" : "demo";
      const stats = data.savedStats ?? null;
      setLastStats(stats);

      // Commit the full scrape run once (never wipe state before fetch or spam PUT inside a loop).
      commitScrapeRun({
        leads: returnedLeads,
        niche: scrapeInput.niche,
        city: scrapeInput.city,
        country: data.country,
        runId: data.runId ?? null,
        planAtTime: data.planAtTime,
        source,
        savedStats: stats,
      });

      // Local-only visual stagger animation (never touches context or triggers saves).
      const staggerCount = Math.min(returnedLeads.length, 16);
      for (let i = 0; i < staggerCount; i++) {
        setRevealedLeads(returnedLeads.slice(0, i + 1));
        await new Promise((r) => setTimeout(r, 45));
      }
      setRevealedLeads(null);

      if (stats?.limitMessage) {
        toast.warning(stats.limitMessage);
      } else if (stats && (stats.addedCount > 0 || stats.updatedCount > 0)) {
        const parts: string[] = [];
        if (stats.addedCount > 0) parts.push(`+${stats.addedCount} new lead${stats.addedCount === 1 ? "" : "s"} saved`);
        if (stats.updatedCount > 0) parts.push(`${stats.updatedCount} existing updated`);
        toast.success(parts.join(" · "));
      } else {
        toast.success(`${returnedLeads.length} leads scraped from ${scrapeInput.city}`);
      }
      onScraped?.(scrapeInput);
    } catch (err) {
      setRevealedLeads(null);
      toast.error(err instanceof Error ? err.message : "The search could not be completed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PhaseShell
      title="Phase 1 — Scrape leads"
      subtitle="Pull local businesses from Google Maps. We capture contact, reviews, photos, and location to score conversion potential."
      onPrev={onPrev}
      onNext={onNext}
      nextDisabled={leads.length === 0 && displayedLeads.length === 0}
      nextLabel="Audit these leads"
      embedded={embedded}
    >
      {saveError ? (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-sm text-[#991b1b]"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveError}</span>
          </span>
          <button
            type="button"
            onClick={clearSaveError}
            aria-label="Dismiss save error"
            className="rounded-md p-1 hover:bg-[#fee2e2]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {activeStats?.limitMessage ? (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#fcd34d] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeStats.limitMessage}</span>
        </div>
      ) : activeStats && (activeStats.addedCount > 0 || activeStats.updatedCount > 0) ? (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--success-bg)] px-4 py-2.5 text-sm text-[var(--success-fg)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            +{activeStats.addedCount} new lead{activeStats.addedCount === 1 ? "" : "s"} saved
            {activeStats.updatedCount > 0 ? ` · ${activeStats.updatedCount} existing updated` : ""}
            {` · ${activeStats.savedTotal} total saved`}
          </span>
        </div>
      ) : null}

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Target</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="niche" className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Niche</Label>
              <select
                id="niche"
                value={nicheChoice}
                onChange={(e) => {
                  const next = e.target.value;
                  setNicheChoice(next);
                  setInput({ ...input, niche: next === "Other" ? customNiche : next });
                }}
                className="h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
              >
                {NICHES.map((niche) => (
                  <option key={niche} value={niche}>{niche}</option>
                ))}
                <option value="Other">Other</option>
              </select>
              {nicheChoice === "Other" ? (
                <Input
                  id="niche-other"
                  autoComplete="off"
                  value={customNiche}
                  onChange={(e) => {
                    setCustomNiche(e.target.value);
                    setInput({ ...input, niche: e.target.value });
                  }}
                  placeholder="Write your niche"
                  className="h-10 text-base"
                  aria-label="Custom niche"
                />
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="city" className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Location</Label>
              <Input id="city" autoComplete="off" value={input.city} onChange={(e) => setInput({ ...input, city: e.target.value })} placeholder="e.g. Bandra, Mumbai" className="h-10 text-base" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="count" className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Count</Label>
              <Input id="count" type="number" inputMode="numeric" min={1} max={50} value={input.count} onChange={(e) => setInput({ ...input, count: Number(e.target.value) })} className="h-10 text-base font-mono tabular-nums" />
            </div>
            <Button onClick={runScrape} disabled={loading} className="w-full h-11 transition-transform duration-150 active:scale-[0.98]">
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scraping...</> : "Scrape leads"}
            </Button>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <Stat label="Found" value={displayedLeads.length} />
              <Stat label="With phone" value={displayedLeads.filter((l) => l.phone).length} />
              <Stat label="No site" value={displayedLeads.filter((l) => !l.website).length} />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Live map</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadMap leads={displayedLeads} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Reviews</TableHead>
                  <TableHead>Site</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence initial={false}>
                  {displayedLeads.map((l, i) => (
                    <motion.tr
                      key={l.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-b border-border"
                    >
                      <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium">{l.name}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" /> {l.address}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="flex flex-col gap-0.5">
                          {l.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {l.phone}</span>}
                          {l.whatsapp && <span className="flex items-center gap-1 text-[color:var(--accent-foreground)]"><MessageCircle className="h-3 w-3" /> WhatsApp</span>}
                          {l.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {l.email}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-[color:var(--chart-4)] text-[color:var(--chart-4)]" />
                          <span className="font-medium">{l.rating?.toFixed(1)}</span>
                          <span className="text-muted-foreground text-xs">({l.reviewsCount})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {l.website ? (
                          <Badge variant="secondary" className="text-xs font-normal"><Globe className="h-3 w-3 mr-1" /> Yes</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs font-normal text-[color:var(--destructive)] border-[color:var(--destructive)]/40 bg-[color:var(--destructive)]/5">No site</Badge>
                        )}
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
            {displayedLeads.length === 0 && !loading && (
              <div className="text-center py-12 text-sm text-muted-foreground">Run a scrape to populate leads</div>
            )}
          </div>
        </CardContent>
      </Card>
    </PhaseShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border px-2.5 py-2">
      <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{label}</div>
      <div className="font-display text-xl tabular-nums mt-0.5">{value}</div>
    </div>
  );
}

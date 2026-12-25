import type {
  AuditResult,
  Lead,
  NormalizedWorkspaceState,
  SavedLeadsUpsertStats,
  SavedRun,
} from "./types";

const GHOST_RUN_WINDOW_MS = 10 * 60 * 1000;

function normalizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizePhone(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\D+/g, "");
}

function normalizeWebsite(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return "";
  try {
    const withProto = /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    const host = url.hostname.replace(/^www\./, "");
    const pathname = url.pathname.replace(/\/+$/, "");
    return `${host}${pathname}`;
  } catch {
    return trimmed
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split(/[?#]/)[0]
      .replace(/\/+$/, "");
  }
}

function hash16Hex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193 ^ 0xdeadbeef;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i & 0xff) << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x7feb352d);
  h1 ^= h1 >>> 15;
  h2 ^= h2 >>> 13;
  h2 = Math.imul(h2, 0xc2b2ae35);
  h2 ^= h2 >>> 16;
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

export function isDemoLead(lead: Partial<Lead> | null | undefined): boolean {
  if (!lead) return false;
  if (lead.source === "demo") return true;
  const id = typeof lead.id === "string" ? lead.id.trim() : "";
  if (/^lead-(?:0[1-9]|1[0-2])$/.test(id)) return true;
  return id.startsWith("lead-") && lead.source !== "live";
}

export function computeDedupeKey(lead: Partial<Lead>): string {
  const placeId = typeof lead.placeId === "string" ? lead.placeId.trim().toLowerCase() : "";
  if (placeId) return `place:${placeId}`;
  const normName = normalizeText(lead.name);
  const normAddress = normalizeText(lead.address) || normalizeText(lead.city);
  const contact = normalizePhone(lead.phone || lead.whatsapp) || normalizeWebsite(lead.website);
  return `biz:${normName}|${normAddress}|${contact}`;
}

export function computeStableLeadId(lead: Partial<Lead>): string {
  if (isDemoLead(lead) && typeof lead.id === "string" && lead.id.trim()) {
    return lead.id.trim();
  }
  const key = typeof lead.dedupeKey === "string" && lead.dedupeKey.trim()
    ? lead.dedupeKey.trim()
    : computeDedupeKey(lead);
  return `ld_${hash16Hex(key)}`;
}

function pickTime(a: string | undefined, b: string | undefined, mode: "min" | "max"): string | undefined {
  const ta = a ? Date.parse(a) : Number.NaN;
  const tb = b ? Date.parse(b) : Number.NaN;
  const hasA = Number.isFinite(ta);
  const hasB = Number.isFinite(tb);
  if (hasA && hasB) return mode === "min" ? (ta <= tb ? a : b) : (ta >= tb ? a : b);
  if (hasA) return a;
  if (hasB) return b;
  return undefined;
}

function uniqueStrings(items: Array<string | undefined | null>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function preferDefined<T>(incoming: T | undefined, existing: T | undefined): T | undefined {
  if (incoming === undefined || incoming === null) return existing;
  if (typeof incoming === "string" && incoming.trim() === "") return existing;
  if (Array.isArray(incoming) && incoming.length === 0 && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  return incoming;
}

export function mergeLeadRecord(
  existing: Lead,
  incoming: Lead,
  runId: string,
  nowIso: string = new Date().toISOString(),
): Lead {
  const dedupeKey = existing.dedupeKey || incoming.dedupeKey || computeDedupeKey(incoming);
  const runIds = uniqueStrings([
    ...(existing.runIds ?? []),
    existing.firstRunId,
    existing.lastRunId,
    ...(incoming.runIds ?? []),
    incoming.firstRunId,
    incoming.lastRunId,
    runId,
  ]);
  const firstSeenAt = pickTime(existing.firstSeenAt, pickTime(incoming.firstSeenAt, nowIso, "min"), "min") ?? nowIso;
  const lastSeenAt = pickTime(existing.lastSeenAt, pickTime(incoming.lastSeenAt, nowIso, "max"), "max") ?? nowIso;

  return {
    ...existing,
    id: existing.id,
    dedupeKey,
    placeId: preferDefined(incoming.placeId, existing.placeId),
    name: preferDefined(incoming.name, existing.name) ?? existing.name,
    category: preferDefined(incoming.category, existing.category) ?? existing.category,
    address: preferDefined(incoming.address, existing.address) ?? existing.address,
    city: preferDefined(incoming.city, existing.city) ?? existing.city,
    country: preferDefined(incoming.country, existing.country),
    phone: preferDefined(incoming.phone, existing.phone),
    whatsapp: preferDefined(incoming.whatsapp, existing.whatsapp),
    email: preferDefined(incoming.email, existing.email),
    website: preferDefined(incoming.website, existing.website),
    rating: preferDefined(incoming.rating, existing.rating),
    reviewsCount: preferDefined(incoming.reviewsCount, existing.reviewsCount),
    lat: typeof incoming.lat === "number" && Number.isFinite(incoming.lat) ? incoming.lat : existing.lat,
    lng: typeof incoming.lng === "number" && Number.isFinite(incoming.lng) ? incoming.lng : existing.lng,
    photosCount: preferDefined(incoming.photosCount, existing.photosCount),
    yearsInBusiness: preferDefined(incoming.yearsInBusiness, existing.yearsInBusiness),
    photos: preferDefined(incoming.photos, existing.photos),
    reviews: preferDefined(incoming.reviews, existing.reviews),
    hours: preferDefined(incoming.hours, existing.hours),
    attributes: preferDefined(incoming.attributes, existing.attributes),
    priceLevel: preferDefined(incoming.priceLevel, existing.priceLevel),
    menuItems: preferDefined(incoming.menuItems, existing.menuItems),
    source: existing.source === "live" || incoming.source === "live" ? "live" : (existing.source ?? incoming.source),
    firstRunId: existing.firstRunId || runId || incoming.firstRunId,
    lastRunId: runId || incoming.lastRunId || existing.lastRunId,
    runIds,
    firstSeenAt,
    lastSeenAt,
    archived: existing.archived ?? false,
  };
}

export function applyIncomingLeadsWithLimit(
  existingById: Record<string, Lead>,
  incomingLeads: Lead[],
  runId: string,
  maxSavedLeads: number,
  nowIso: string = new Date().toISOString(),
): {
  leadsById: Record<string, Lead>;
  upsertedLeads: Lead[];
  stats: SavedLeadsUpsertStats;
} {
  const limit = Number.isFinite(maxSavedLeads) ? Math.max(0, Math.trunc(maxSavedLeads)) : 0;
  const nextById: Record<string, Lead> = { ...existingById };
  const idByDedupeKey = new Map<string, string>();
  let activeCount = 0;

  for (const lead of Object.values(nextById)) {
    if (isDemoLead(lead)) continue;
    const key = lead.dedupeKey || computeDedupeKey(lead);
    idByDedupeKey.set(key, lead.id);
    if (!lead.archived) activeCount += 1;
  }

  let addedCount = 0;
  let updatedCount = 0;
  let skippedForLimit = 0;
  const touched = new Map<string, Lead>();

  for (const raw of incomingLeads) {
    if (isDemoLead(raw)) continue;
    const dedupeKey = raw.dedupeKey || computeDedupeKey(raw);
    const existingId = idByDedupeKey.get(dedupeKey);

    if (existingId && nextById[existingId]) {
      const merged = mergeLeadRecord(nextById[existingId], { ...raw, dedupeKey, source: "live" }, runId, nowIso);
      nextById[existingId] = merged;
      touched.set(existingId, merged);
      updatedCount += 1;
      continue;
    }

    if (activeCount >= limit) {
      skippedForLimit += 1;
      continue;
    }

    const stableId = computeStableLeadId({ ...raw, dedupeKey, source: "live" });
    const created: Lead = {
      ...raw,
      id: stableId,
      dedupeKey,
      source: "live",
      firstRunId: raw.firstRunId || runId,
      lastRunId: runId,
      runIds: uniqueStrings([...(raw.runIds ?? []), runId]),
      firstSeenAt: raw.firstSeenAt || nowIso,
      lastSeenAt: raw.lastSeenAt || nowIso,
      archived: false,
    };
    nextById[stableId] = created;
    idByDedupeKey.set(dedupeKey, stableId);
    touched.set(stableId, created);
    addedCount += 1;
    activeCount += 1;
  }

  const limitMessage = skippedForLimit > 0
    ? `Saved ${addedCount} new and updated ${updatedCount} existing leads. ${skippedForLimit} new lead${skippedForLimit === 1 ? "" : "s"} skipped because your plan limit of ${limit} saved leads was reached. Archive or upgrade to save more.`
    : null;

  return {
    leadsById: nextById,
    upsertedLeads: Array.from(touched.values()),
    stats: {
      ok: true,
      addedCount,
      updatedCount,
      skippedForLimit,
      savedTotal: activeCount,
      limit,
      limitMessage,
    },
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asLeadArray(value: unknown): Lead[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Lead => Boolean(item && typeof item === "object" && typeof (item as Lead).id === "string"));
}

function leadSignature(lead: Lead): string {
  return computeDedupeKey({ ...lead, placeId: undefined });
}

function runTimestampMs(rawRun: Record<string, unknown>): number {
  const rawDate = rawRun.createdAt ?? rawRun.date;
  if (typeof rawDate !== "string") return 0;
  const ms = Date.parse(rawDate);
  return Number.isFinite(ms) ? ms : 0;
}

function isStrictSubset(small: Set<string>, large: Set<string>): boolean {
  if (small.size === 0 || small.size >= large.size) return false;
  for (const item of small) {
    if (!large.has(item)) return false;
  }
  return true;
}

function isLegacyLiveId(id: string): boolean {
  return /^live-\d+$/.test(id);
}

export function normalizeLegacyWorkspaceState(raw: unknown): NormalizedWorkspaceState {
  const obj = asRecord(raw);
  const niche = typeof obj.niche === "string" ? obj.niche : "Dentist";
  const city = typeof obj.city === "string" ? obj.city : "Bandra, Mumbai";
  const count = typeof obj.count === "number" && Number.isFinite(obj.count) ? Math.max(1, Math.trunc(obj.count)) : 12;
  const platform = typeof obj.platform === "string" ? obj.platform : "lovable";
  const selectedStyles = asRecord(obj.selectedStyles) as Record<string, string>;
  const selectedArchetypes = asRecord(obj.selectedArchetypes) as Record<string, string>;
  const rawMeta = asRecord(obj.meta) as Record<string, Record<string, unknown>>;
  const rawActivity = Array.isArray(obj.activity)
    ? (obj.activity as Array<{ id: string; at: string; label: string; tone: "queued" | "done" | "paused" }>)
    : [];
  const rawSelectedId = typeof obj.selectedId === "string" ? obj.selectedId : null;
  const rawActiveRunId = typeof obj.activeRunId === "string" ? obj.activeRunId : null;

  // Already normalized shape (leadsById present)
  if (obj.leadsById && typeof obj.leadsById === "object" && !Array.isArray(obj.leadsById)) {
    const leadsById = { ...(obj.leadsById as Record<string, Lead>) };
    const auditsById = { ...asRecord(obj.auditsById) } as Record<string, AuditResult>;
    const rawRuns = Array.isArray(obj.runs) ? obj.runs : [];
    const runs: SavedRun[] = rawRuns
      .map((r) => asRecord(r))
      .filter((r) => typeof r.id === "string" && r.id.trim())
      .map((r) => {
        const embeddedLeads = asLeadArray(r.leads);
        const leadIds = Array.isArray(r.leadIds)
          ? r.leadIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0)
          : embeddedLeads.map((l) => l.id);
        return {
          id: String(r.id),
          niche: typeof r.niche === "string" ? r.niche : niche,
          city: typeof r.city === "string" ? r.city : city,
          country: typeof r.country === "string" && r.country ? r.country : undefined,
          createdAt: typeof r.createdAt === "string" ? r.createdAt : (typeof r.date === "string" ? r.date : new Date(0).toISOString()),
          leadCount: typeof r.leadCount === "number" ? r.leadCount : leadIds.length,
          leadIds,
          planAtTime: typeof r.planAtTime === "string" ? r.planAtTime : undefined,
          mode: r.mode === "demo" || r.mode === "live" ? r.mode : undefined,
        };
      });
    return {
      niche,
      city,
      count,
      activeRunId: rawActiveRunId ?? runs[0]?.id ?? null,
      leadsById,
      auditsById,
      runs,
      selectedId: rawSelectedId,
      selectedStyles,
      selectedArchetypes,
      platform,
      meta: rawMeta,
      activity: rawActivity,
      droppedGhostRunIds: [],
      idRemapByRun: {},
    };
  }

  // Legacy shape with duplicated runs[].leads / runs[].audits and colliding live-* IDs
  const rawRuns = Array.isArray(obj.runs) ? obj.runs.map(asRecord).filter((r) => typeof r.id === "string" && r.id.trim()) : [];
  const preparedRuns = rawRuns.map((r, index) => {
    const id = String(r.id);
    const runNiche = typeof r.niche === "string" ? r.niche : niche;
    const runCity = typeof r.city === "string" ? r.city : city;
    const leads = asLeadArray(r.leads);
    const audits = asRecord(r.audits) as Record<string, AuditResult>;
    const createdAt = typeof r.createdAt === "string"
      ? r.createdAt
      : (typeof r.date === "string" ? r.date : new Date(0).toISOString());
    const ts = runTimestampMs(r);
    const sigs = new Set(leads.map(leadSignature));
    const normTarget = `${normalizeText(runNiche)}|${normalizeText(runCity)}`;
    return { id, runNiche, runCity, createdAt, ts, leads, audits, sigs, normTarget, index, raw: r };
  });

  const droppedGhostRunIds: string[] = [];
  const ghostSet = new Set<string>();

  for (const candidate of preparedRuns) {
    if (Object.keys(candidate.audits).length > 0 || candidate.leads.length === 0) continue;
    const isGhost = preparedRuns.some((other) => {
      if (other.id === candidate.id) return false;
      if (other.normTarget !== candidate.normTarget) return false;
      const delta = Math.abs(other.ts - candidate.ts);
      if (candidate.ts > 0 && other.ts > 0 && delta > GHOST_RUN_WINDOW_MS) return false;
      return isStrictSubset(candidate.sigs, other.sigs);
    });
    if (isGhost) {
      ghostSet.add(candidate.id);
      droppedGhostRunIds.push(candidate.id);
    }
  }

  const keptRuns = preparedRuns.filter((r) => !ghostSet.has(r.id));

  // Detect colliding legacy live-* IDs across kept runs (same id, different business signature)
  const sigsByRawId = new Map<string, Set<string>>();
  for (const r of keptRuns) {
    for (const lead of r.leads) {
      if (!isLegacyLiveId(lead.id)) continue;
      const set = sigsByRawId.get(lead.id) ?? new Set<string>();
      set.add(leadSignature(lead));
      sigsByRawId.set(lead.id, set);
    }
  }
  const collidingIds = new Set<string>();
  for (const [id, sigs] of sigsByRawId) {
    if (sigs.size > 1) collidingIds.add(id);
  }

  const leadsById: Record<string, Lead> = {};
  const auditsById: Record<string, AuditResult> = {};
  const canonicalIdByDedupeKey = new Map<string, string>();
  const idRemapByRun: Record<string, Record<string, string>> = {};
  const runs: SavedRun[] = [];

  // Process oldest -> newest so firstSeenAt/firstRunId are earliest and lastSeenAt/lastRunId are newest
  const chronological = [...keptRuns].sort((a, b) => a.ts - b.ts);
  for (const r of chronological) {
    const remap: Record<string, string> = {};
    const runLeadIds: string[] = [];
    const runTsIso = r.ts > 0 ? new Date(r.ts).toISOString() : r.createdAt;

    for (const lead of r.leads) {
      const demo = isDemoLead(lead);
      const dedupeKey = lead.dedupeKey || computeDedupeKey(lead);
      let targetId: string;

      if (demo) {
        targetId = lead.id;
      } else if (canonicalIdByDedupeKey.has(dedupeKey)) {
        targetId = canonicalIdByDedupeKey.get(dedupeKey)!;
      } else if (collidingIds.has(lead.id)) {
        targetId = `${r.id}:${lead.id}`;
      } else {
        targetId = lead.id;
      }

      if (!demo) {
        canonicalIdByDedupeKey.set(dedupeKey, targetId);
      }
      remap[lead.id] = targetId;
      runLeadIds.push(targetId);

      const enriched: Lead = {
        ...lead,
        id: targetId,
        dedupeKey,
        source: demo ? "demo" : (lead.source ?? "live"),
        firstSeenAt: lead.firstSeenAt ?? runTsIso,
        lastSeenAt: lead.lastSeenAt ?? runTsIso,
      };
      if (leadsById[targetId]) {
        leadsById[targetId] = mergeLeadRecord(leadsById[targetId], enriched, r.id, runTsIso);
      } else {
        leadsById[targetId] = {
          ...enriched,
          firstRunId: enriched.firstRunId ?? r.id,
          lastRunId: r.id,
          runIds: uniqueStrings([...(enriched.runIds ?? []), r.id]),
        };
      }

      const rawAudit = r.audits[lead.id];
      if (rawAudit && typeof rawAudit === "object") {
        auditsById[targetId] = { ...rawAudit, leadId: targetId };
      }
    }

    idRemapByRun[r.id] = remap;
    runs.push({
      id: r.id,
      niche: r.runNiche,
      city: r.runCity,
      country: typeof r.raw.country === "string" && r.raw.country ? r.raw.country : undefined,
      createdAt: r.createdAt,
      leadCount: runLeadIds.length,
      leadIds: uniqueStrings(runLeadIds),
      planAtTime: typeof r.raw.planAtTime === "string" ? r.raw.planAtTime : undefined,
      mode: r.leads.length > 0 && r.leads.every(isDemoLead) ? "demo" : "live",
    });
  }

  // Keep newest-first run order matching existing UI conventions
  runs.reverse();

  // If state had top-level leads with no runs yet, preserve them without dropping anything
  const topLeads = asLeadArray(obj.leads);
  const topAudits = asRecord(obj.audits) as Record<string, AuditResult>;
  if (runs.length === 0 && topLeads.length > 0) {
    const fallbackRunId = `legacy-${normalizeText(niche) || "run"}`;
    const fallbackRemap: Record<string, string> = {};
    const fallbackLeadIds: string[] = [];
    for (const lead of topLeads) {
      const demo = isDemoLead(lead);
      const dedupeKey = lead.dedupeKey || computeDedupeKey(lead);
      const targetId = lead.id;
      fallbackRemap[lead.id] = targetId;
      fallbackLeadIds.push(targetId);
      leadsById[targetId] = {
        ...lead,
        dedupeKey,
        source: demo ? "demo" : (lead.source ?? "live"),
        firstRunId: lead.firstRunId ?? fallbackRunId,
        lastRunId: lead.lastRunId ?? fallbackRunId,
        runIds: uniqueStrings([...(lead.runIds ?? []), fallbackRunId]),
      };
      if (topAudits[lead.id]) {
        auditsById[targetId] = { ...topAudits[lead.id], leadId: targetId };
      }
    }
    idRemapByRun[fallbackRunId] = fallbackRemap;
    runs.push({
      id: fallbackRunId,
      niche,
      city,
      createdAt: new Date(0).toISOString(),
      leadCount: fallbackLeadIds.length,
      leadIds: uniqueStrings(fallbackLeadIds),
      mode: topLeads.every(isDemoLead) ? "demo" : "live",
    });
  }

  const activeRunId = rawActiveRunId && runs.some((r) => r.id === rawActiveRunId)
    ? rawActiveRunId
    : (runs[0]?.id ?? null);
  const activeRemap = activeRunId ? (idRemapByRun[activeRunId] ?? {}) : {};

  // Remap top-level audits/meta/selection using the active run's ID map
  for (const [oldId, audit] of Object.entries(topAudits)) {
    const targetId = activeRemap[oldId] ?? (leadsById[oldId] ? oldId : null);
    if (targetId && !auditsById[targetId] && audit && typeof audit === "object") {
      auditsById[targetId] = { ...audit, leadId: targetId };
    }
  }

  const remappedMeta: Record<string, Record<string, unknown>> = {};
  for (const [oldId, metaVal] of Object.entries(rawMeta)) {
    const targetId = activeRemap[oldId] ?? oldId;
    if (metaVal && typeof metaVal === "object") {
      remappedMeta[targetId] = metaVal;
    }
  }

  const remappedStyles: Record<string, string> = {};
  for (const [oldId, styleId] of Object.entries(selectedStyles)) {
    if (typeof styleId === "string") remappedStyles[activeRemap[oldId] ?? oldId] = styleId;
  }

  const remappedArchetypes: Record<string, string> = {};
  for (const [oldId, archId] of Object.entries(selectedArchetypes)) {
    if (typeof archId === "string") remappedArchetypes[activeRemap[oldId] ?? oldId] = archId;
  }

  const selectedId = rawSelectedId ? (activeRemap[rawSelectedId] ?? rawSelectedId) : null;

  return {
    niche,
    city,
    count,
    activeRunId,
    leadsById,
    auditsById,
    runs,
    selectedId,
    selectedStyles: remappedStyles,
    selectedArchetypes: remappedArchetypes,
    platform,
    meta: remappedMeta,
    activity: rawActivity,
    droppedGhostRunIds,
    idRemapByRun,
  };
}

/**
 * Strips duplicated full Lead/Audit objects out of `runs[]` before storing
 * `workspace_state.state` so Neon rows stay compact.
 */
export function buildCompactWorkspaceState(raw: unknown): Record<string, unknown> {
  const obj = asRecord(raw);
  const runs = Array.isArray(obj.runs)
    ? obj.runs.map((entry) => {
        const r = asRecord(entry);
        const embeddedLeads = asLeadArray(r.leads);
        const leadIds = Array.isArray(r.leadIds)
          ? r.leadIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0)
          : embeddedLeads.map((l) => l.id);
        const compact: Record<string, unknown> = {
          id: typeof r.id === "string" ? r.id : "",
          niche: typeof r.niche === "string" ? r.niche : "",
          city: typeof r.city === "string" ? r.city : "",
          createdAt: typeof r.createdAt === "string" ? r.createdAt : (typeof r.date === "string" ? r.date : new Date(0).toISOString()),
          leadCount: typeof r.leadCount === "number" ? r.leadCount : leadIds.length,
          leadIds: uniqueStrings(leadIds),
        };
        if (typeof r.country === "string" && r.country) compact.country = r.country;
        if (typeof r.planAtTime === "string" && r.planAtTime) compact.planAtTime = r.planAtTime;
        if (r.mode === "live" || r.mode === "demo") compact.mode = r.mode;
        return compact;
      })
    : [];

  const next: Record<string, unknown> = { ...obj, runs };
  // When leadsById is supplied, avoid duplicating the active run's full lead list/audits.
  if (obj.leadsById && typeof obj.leadsById === "object" && !Array.isArray(obj.leadsById)) {
    delete next.leads;
    if (obj.auditsById && typeof obj.auditsById === "object" && !Array.isArray(obj.auditsById)) {
      delete next.audits;
    }
  }
  return next;
}

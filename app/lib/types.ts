export type LeadReview = {
  author: string;
  rating: number;
  text: string;
  date?: string;
};

export type LeadMenuCategory = {
  category: string;
  items: string[];
};

export type Lead = {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  rating?: number;
  reviewsCount?: number;
  lat: number;
  lng: number;
  photosCount?: number;
  yearsInBusiness?: number;
  photos?: string[];
  reviews?: LeadReview[];
  hours?: string[];
  attributes?: string[];
  priceLevel?: string;
  menuItems?: LeadMenuCategory[];
  placeId?: string;
  dedupeKey?: string;
  country?: string;
  firstRunId?: string;
  lastRunId?: string;
  runIds?: string[];
  source?: "live" | "demo";
  firstSeenAt?: string;
  lastSeenAt?: string;
  archived?: boolean;
};

export type AuditResult = {
  leadId: string;
  pageSpeedScore: number;
  hasWebsite: boolean;
  mobileFriendly: boolean;
  https: boolean;
  hasSchema: boolean;
  loadTimeMs: number;
  gaps: string[];
  biggestGap: string;
  estLostRevenuePerMonth: number;
};

export type RankedLead = Lead & {
  audit: AuditResult;
  score: number;
  scoreBreakdown: {
    noOrBadSite: number;
    reviewVolume: number;
    rating: number;
    recency: number;
    reachable: number;
    industryFit: number;
  };
};

export type SavedRun = {
  id: string;
  niche: string;
  city: string;
  country?: string;
  createdAt: string;
  leadCount: number;
  leadIds: string[];
  planAtTime?: string;
  mode?: "live" | "demo";
};

export type SavedLeadPatch = {
  archived?: boolean;
  selected?: boolean;
  audit?: AuditResult | null;
  rankScore?: number | null;
  outreachState?: Record<string, unknown> | null;
  buildState?: Record<string, unknown> | null;
};

export type LeadsStorePatch = SavedLeadPatch & {
  id: string;
};

export type SavedLeadRecord = {
  id: string;
  dedupeKey: string;
  placeId?: string;
  firstRunId?: string;
  lastRunId?: string;
  runIds: string[];
  niche: string;
  city: string;
  country?: string;
  name: string;
  source: "live" | "demo";
  archived: boolean;
  selected: boolean;
  rankScore?: number;
  lead: Lead;
  audit?: AuditResult;
  outreachState?: Record<string, unknown>;
  buildState?: Record<string, unknown>;
  firstSeenAt: string;
  lastSeenAt: string;
  updatedAt: string;
};

export type SavedLeadsUpsertStats = {
  ok: boolean;
  addedCount: number;
  updatedCount: number;
  skippedForLimit: number;
  savedTotal: number;
  limit: number;
  limitMessage: string | null;
};

export type NormalizedWorkspaceState = {
  niche: string;
  city: string;
  count: number;
  activeRunId: string | null;
  leadsById: Record<string, Lead>;
  auditsById: Record<string, AuditResult>;
  runs: SavedRun[];
  selectedId: string | null;
  selectedStyles: Record<string, string>;
  selectedArchetypes: Record<string, string>;
  platform: string;
  meta: Record<string, Record<string, unknown>>;
  activity: Array<{ id: string; at: string; label: string; tone: "queued" | "done" | "paused" }>;
  droppedGhostRunIds: string[];
  idRemapByRun: Record<string, Record<string, string>>;
};

export type WorkspaceHydration = {
  prefs: unknown | null;
  state: unknown | null;
  savedLeads: SavedLeadRecord[];
  savedRuns: SavedRun[];
};

export type ScrapeInput = {
  niche: string;
  city: string;
  count: number;
};

export type OutreachChannel = "whatsapp" | "email" | "instagram";
export type OutreachLanguage = "english" | "hinglish";

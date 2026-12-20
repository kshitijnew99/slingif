import curatedBundle from "@/data/design-styles.json";
import { DESIGN_STYLES_SEED, type DesignStyle, type DesignStyleTokens } from "./designStylesSeed";

export type { DesignStyle, DesignStyleTokens };

const BUNDLED_EXTERNAL_STYLES: DesignStyle[] = ((curatedBundle as { styles?: DesignStyle[] }).styles ?? []) as DesignStyle[];

let registeredExternalStyles: DesignStyle[] = [];

const NICHE_KEYWORDS: Record<string, string[]> = {
  dentist: ["dentist", "dental", "orthodont", "teeth", "tooth", "smile", "implant"],
  salon: ["salon", "hair", "beauty", "parlour", "parlor", "barber", "bridal", "makeup", "nail", "grooming"],
  clinic: ["clinic", "polyclinic", "diagnostic", "physio", "health", "medical", "hospital"],
  spa: ["spa", "wellness", "ayurved", "massage", "yoga", "skincare", "derma", "facial"],
  gym: ["gym", "fitness", "crossfit", "pilates", "workout", "training", "martial", "athletic"],
  restaurant: ["restaurant", "bistro", "dining", "kitchen", "dhaba", "biryani", "eatery", "bakery", "sweet", "food"],
  cafe: ["cafe", "café", "coffee", "roaster", "tea", "chai", "patisserie"],
  lawyer: ["lawyer", "advocate", "legal", "attorney", "law", "notary", "counsel", "tax", "chartered"],
  doctor: ["doctor", "physician", "specialist", "pediatric", "orthopedic", "cardio", "surgeon", "ent"],
  coaching: ["coaching", "tuition", "academy", "institute", "tutor", "classes", "mentor", "prep", "school"],
};

const EXACT_WORD_KEYWORDS = new Set(["spa", "gym", "tea", "law", "tax", "ent"]);

function matchesKeyword(query: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = EXACT_WORD_KEYWORDS.has(keyword) ? `(?:^|\\b)${escaped}(?:\\b|$)` : `(?:^|\\b)${escaped}`;
  return new RegExp(pattern, "i").test(query);
}

function isValidStyle(s: unknown): s is DesignStyle {
  if (!s || typeof s !== "object") return false;
  const candidate = s as Partial<DesignStyle>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === "string" &&
    candidate.name.trim().length > 0 &&
    Array.isArray(candidate.niches) &&
    candidate.tokens !== undefined &&
    typeof candidate.tokens.bg === "string" &&
    typeof candidate.tokens.accent === "string"
  );
}

function mergeStylePools(...pools: DesignStyle[][]): DesignStyle[] {
  const byId = new Map<string, DesignStyle>();
  for (const pool of pools) {
    for (const item of pool) {
      if (isValidStyle(item)) {
        byId.set(item.id, item);
      }
    }
  }
  return Array.from(byId.values());
}

/**
 * Register or replace an external bundle of design styles at runtime (merged over the built-in seed).
 */
export function registerDesignStyles(styles: DesignStyle[]): DesignStyle[] {
  registeredExternalStyles = Array.isArray(styles) ? styles.filter(isValidStyle) : [];
  return getAllDesignStyles();
}

export function getAllDesignStyles(): DesignStyle[] {
  return mergeStylePools(DESIGN_STYLES_SEED, BUNDLED_EXTERNAL_STYLES, registeredExternalStyles);
}

export function getStyleById(id: string | null | undefined): DesignStyle | undefined {
  if (!id) return undefined;
  const needle = id.trim().toLowerCase();
  if (!needle) return undefined;
  return getAllDesignStyles().find((s) => s.id.toLowerCase() === needle);
}

function expandNicheTargets(niche: string): Set<string> {
  const q = niche.trim().toLowerCase();
  const targets = new Set<string>();
  if (!q) return targets;
  targets.add(q);

  for (const [canonical, keywords] of Object.entries(NICHE_KEYWORDS)) {
    if (matchesKeyword(q, canonical) || keywords.some((kw) => matchesKeyword(q, kw))) {
      targets.add(canonical);
    }
  }
  return targets;
}

export function getRecommendedStyles(niche: string): DesignStyle[] {
  const all = getAllDesignStyles();
  const q = (niche ?? "").trim().toLowerCase();
  if (!q) return all;

  const targets = expandNicheTargets(q);
  const matched = all.filter((style) =>
    style.niches.some((sn) => {
      const lower = sn.trim().toLowerCase();
      if (targets.has(lower)) return true;
      return q.includes(lower) || lower.includes(q);
    }),
  );

  return matched.length > 0 ? matched : all;
}

function hashLeadKey(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function getDefaultStyleForLead(leadId: string, niche: string): DesignStyle {
  const pool = getRecommendedStyles(niche);
  const key = `${leadId}::${(niche ?? "").trim().toLowerCase()}`;
  const idx = hashLeadKey(key) % pool.length;
  return pool[idx] ?? pool[0];
}

export function pickShuffledStyle(currentId: string, niche: string): DesignStyle {
  const recommended = getRecommendedStyles(niche).filter((s) => s.id !== currentId);
  const all = getAllDesignStyles();
  const pool = recommended.length > 0 ? recommended : all.filter((s) => s.id !== currentId);
  if (pool.length === 0) {
    return getStyleById(currentId) ?? all[0];
  }
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? pool[0];
}

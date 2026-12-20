export type ArchetypeId =
  | "editorial-split"
  | "full-bleed-immersive"
  | "menu-first"
  | "trust-first"
  | "gallery-wall"
  | "offer-led"
  | "story-heritage"
  | "minimal-swiss";

export type SectionSlot =
  | "proof"
  | "offerings"
  | "story"
  | "gallery"
  | "reviews"
  | "faq"
  | "location";

export type HeroKind =
  | "split"
  | "full-bleed"
  | "compact-tabs"
  | "trust-card"
  | "masonry"
  | "offer-banner"
  | "heritage"
  | "swiss-type";

export type NavKind = "minimal" | "centered" | "utility-bar" | "editorial";

export type FooterKind = "compact" | "columns" | "hairline";

export type LayoutArchetype = {
  id: ArchetypeId;
  name: string;
  tagline: string;
  heroKind: HeroKind;
  navKind: NavKind;
  footerKind: FooterKind;
  sectionOrder: SectionSlot[];
  signatureRule: string;
};

const ARCHETYPES: LayoutArchetype[] = [
  {
    id: "editorial-split",
    name: "Editorial Split",
    tagline: "Asymmetric headline canvas paired with a framed visual card",
    heroKind: "split",
    navKind: "editorial",
    footerKind: "columns",
    sectionOrder: ["proof", "story", "offerings", "gallery", "reviews", "faq", "location"],
    signatureRule: "60/40 asymmetric split above the fold; story precedes offerings.",
  },
  {
    id: "full-bleed-immersive",
    name: "Full-Bleed Immersive",
    tagline: "Edge-to-edge atmospheric hero opening straight into visual atmosphere",
    heroKind: "full-bleed",
    navKind: "centered",
    footerKind: "compact",
    sectionOrder: ["gallery", "proof", "offerings", "reviews", "story", "location", "faq"],
    signatureRule: "Full-viewport hero canvas with centered mark and gallery-first scroll.",
  },
  {
    id: "menu-first",
    name: "Menu-First",
    tagline: "Compact header with instant category tabs for browse-ready visitors",
    heroKind: "compact-tabs",
    navKind: "utility-bar",
    footerKind: "compact",
    sectionOrder: ["offerings", "proof", "location", "reviews", "gallery", "faq", "story"],
    signatureRule: "Puts tabbed offerings at the top with quick jump to timings and directions.",
  },
  {
    id: "trust-first",
    name: "Trust-First Professional",
    tagline: "Credentialed hero with verified proof card and review-led reassurance",
    heroKind: "trust-card",
    navKind: "utility-bar",
    footerKind: "columns",
    sectionOrder: ["proof", "reviews", "offerings", "faq", "story", "location", "gallery"],
    signatureRule: "Pairs primary CTA with a structured proof card and early verified reviews.",
  },
  {
    id: "gallery-wall",
    name: "Gallery Wall",
    tagline: "Masonry visual rhythm highlighting space, craft, and work",
    heroKind: "masonry",
    navKind: "minimal",
    footerKind: "hairline",
    sectionOrder: ["gallery", "offerings", "proof", "story", "reviews", "location", "faq"],
    signatureRule: "Masonry visual frame above the fold with hairline section dividers.",
  },
  {
    id: "offer-led",
    name: "Offer-Led",
    tagline: "High-clarity booking banner built for rapid WhatsApp conversion",
    heroKind: "offer-banner",
    navKind: "utility-bar",
    footerKind: "hairline",
    sectionOrder: ["offerings", "reviews", "proof", "faq", "location", "story", "gallery"],
    signatureRule: "Action-first booking strip and ticket-stub card ahead of supporting detail.",
  },
  {
    id: "story-heritage",
    name: "Story / Heritage",
    tagline: "Framed heritage typography leading with neighborhood provenance",
    heroKind: "heritage",
    navKind: "centered",
    footerKind: "columns",
    sectionOrder: ["story", "proof", "gallery", "offerings", "reviews", "location", "faq"],
    signatureRule: "Leads with neighborhood story and architectural hairline framing.",
  },
  {
    id: "minimal-swiss",
    name: "Minimal Swiss",
    tagline: "Typographic grid with crisp hairline rules and oversized locality mark",
    heroKind: "swiss-type",
    navKind: "minimal",
    footerKind: "hairline",
    sectionOrder: ["proof", "offerings", "location", "story", "faq", "reviews", "gallery"],
    signatureRule: "Strict typographic hierarchy, hairline rules, and oversized city mark.",
  },
];

function fnv1a32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function getAllArchetypes(): LayoutArchetype[] {
  return [...ARCHETYPES];
}

export function getArchetypeById(id: string | null | undefined): LayoutArchetype | undefined {
  if (!id) return undefined;
  const needle = id.trim().toLowerCase();
  if (!needle) return undefined;
  return ARCHETYPES.find((item) => item.id.toLowerCase() === needle);
}

export function getDefaultArchetypeForLead(leadId: string): LayoutArchetype {
  const idx = fnv1a32(leadId) % ARCHETYPES.length;
  return ARCHETYPES[idx] ?? ARCHETYPES[0];
}

export function pickShuffledArchetype(currentId: string): LayoutArchetype {
  const pool = ARCHETYPES.filter((item) => item.id !== currentId);
  if (pool.length === 0) return ARCHETYPES[0];
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? pool[0];
}

import {
  getDefaultArchetypeForLead,
  type LayoutArchetype,
  type SectionSlot,
} from "./demoArchetypes";
import { renderDemoSiteHtml } from "./demoHtml";
import { getDefaultStyleForLead, type DesignStyle } from "./designStyles";
import { buildNicheCopy } from "./nicheCopy";
import {
  getNicheRecipe,
  resolveNicheKey,
  signatureSpec,
  type NicheRecipe,
} from "./nicheRecipes";
import type { RankedLead } from "./types";

function sectionPromptLine(
  slot: SectionSlot,
  l: RankedLead,
  recipe: NicheRecipe,
  copy: ReturnType<typeof buildNicheCopy>,
  archetype: LayoutArchetype,
): string {
  const title = recipe.sectionTitles[slot];
  switch (slot) {
    case "proof": {
      const metrics: string[] = [];
      if (copy.availability.hasRating) metrics.push(`${l.rating!.toFixed(1)}★ Google rating`);
      if (copy.availability.hasReviewsCount) metrics.push(`${l.reviewsCount} Google reviews`);
      if (copy.availability.hasYears) metrics.push(`${l.yearsInBusiness} years in ${copy.cityShort}`);
      if (l.photosCount && l.photosCount > 0) metrics.push(`${l.photosCount} Maps photos`);
      if (copy.availability.hasPriceLevel) metrics.push(`price tier ${l.priceLevel}`);
      const detail = metrics.length > 0 ? metrics.join(" · ") : `${recipe.label} in ${copy.cityShort}`;
      return `${title} — Verified metrics strip (${detail}) with animated numeric counters on scroll.`;
    }
    case "offerings": {
      const tabNames = copy.availability.hasMenuItems
        ? copy.menuItems.map((g) => g.category).join(", ")
        : recipe.offeringTabs.map((t) => t.tab).join(", ");
      const layoutNote =
        archetype.id === "menu-first" || archetype.id === "minimal-swiss"
          ? "ruled ledger rows"
          : "card grid";
      return `${title} — "${recipe.offeringsTitle}" interactive category tabs (${tabNames}) rendered as ${layoutNote}; do not invent prices.`;
    }
    case "story": {
      const attrsNote = copy.availability.hasAttributes
        ? ` Highlight verified attributes: ${copy.highlights.join(", ")}.`
        : "";
      return `${title} — ${copy.storyBody}${attrsNote}`;
    }
    case "gallery":
      return copy.availability.hasPhotos
        ? `${title} — Responsive photo showcase using the ${copy.photos.length} sourced client photos with lazy loading.`
        : `${title} — Clean Hairline-inspired ${recipe.label.toLowerCase()} SVG visual block + neighbourhood card (no stock photos claimed as client photos).`;
    case "reviews":
      return copy.availability.hasReviews
        ? `${title} — Sliding review marquee/track displaying the ${copy.reviews.length} sourced Google reviews (paused on hover, grid fallback on reduced motion).`
        : `${title} — Verified Google rating/count summary card (${copy.proofBadge}) linking to Google Maps, with zero fabricated quotes.`;
    case "faq":
      return `${title} — Interactive <details> accordion answering: ${recipe.faqs.map((f) => `"${f.q}"`).join("; ")}.`;
    case "location": {
      const hoursNote = copy.availability.hasHours
        ? `sourced hours (${copy.hours.slice(0, 2).join("; ")}${copy.hours.length > 2 ? "; ..." : ""})`
        : "WhatsApp/phone enquiry note for timings (do not invent hours)";
      return `${title} — Real embedded Google Maps <iframe> (https://maps.google.com/maps?q=...&output=embed) for ${l.address}, Google Maps directions link, and ${hoursNote}.`;
    }
  }
}

export function buildPrompt(
  l: RankedLead,
  platform: string,
  style?: DesignStyle,
  archetype?: LayoutArchetype,
): string {
  const activeStyle = style ?? getDefaultStyleForLead(l.id, l.category);
  const activeArchetype = archetype ?? getDefaultArchetypeForLead(l.id);
  const nicheKey = resolveNicheKey(l.category);
  const recipe = getNicheRecipe(nicheKey);
  const copy = buildNicheCopy(l, nicheKey);
  const sig = signatureSpec(activeArchetype.id, nicheKey, l);

  const displayFont = activeStyle.fonts[0] ?? "Plus Jakarta Sans";
  const bodyFont = activeStyle.fonts[1] ?? activeStyle.fonts[0] ?? "Inter";

  const phoneClean = (l.phone ?? "").trim();
  const telDigits = phoneClean.replace(/\s+/g, "");
  const waDigits = (l.whatsapp ?? l.phone ?? "").replace(/\D/g, "");
  const waLine = waDigits.length >= 7 ? `https://wa.me/${waDigits}` : "Not listed (use phone or Google Maps)";
  const telLine = telDigits.length >= 7 ? `tel:${telDigits}` : "Not listed";

  const factLines: string[] = [
    `Name: ${l.name}`,
    `Category: ${l.category} (canonical niche: ${recipe.label}, schema @type: ${recipe.schemaType})`,
    `Address: ${l.address}`,
    `City: ${l.city}`,
    `Phone: ${phoneClean || "Not listed"}`,
    `WhatsApp: ${waDigits.length >= 7 ? `wa.me/${waDigits}` : "Not listed"}`,
  ];
  if (copy.availability.hasRating || copy.availability.hasReviewsCount) {
    const ratingPart = copy.availability.hasRating ? `${l.rating!.toFixed(1)}★` : "unrated";
    const countPart = copy.availability.hasReviewsCount ? ` (${l.reviewsCount} Google reviews)` : "";
    factLines.push(`Google rating: ${ratingPart}${countPart}`);
  }
  if (copy.availability.hasYears) {
    factLines.push(`Years in business: ${l.yearsInBusiness} years in ${copy.cityShort}`);
  }
  if (copy.availability.hasPriceLevel) {
    factLines.push(`Price tier: ${l.priceLevel}`);
  }
  if (copy.availability.hasAttributes) {
    factLines.push(`Verified attributes: ${copy.highlights.join(", ")}`);
  }
  if (copy.availability.hasHours) {
    factLines.push(`Opening hours: ${copy.hours.join(" | ")}`);
  }
  if (copy.availability.hasMenuItems) {
    factLines.push(
      `Sourced offerings/menu: ${copy.menuItems.map((g) => `${g.category} (${g.items.join(", ")})`).join("; ")}`,
    );
  }
  if (copy.availability.hasPhotos) {
    factLines.push(`Sourced photos (${copy.photos.length}): ${copy.photos.join(" , ")}`);
  } else {
    factLines.push("Sourced photos: None — use clean geometric/Hairline SVG visual blocks, never claim stock photos as client photos.");
  }
  if (copy.availability.hasReviews) {
    factLines.push(
      `Sourced reviews (${copy.reviews.length}): ${copy.reviews.map((r) => `"${r.text}" — ${r.author} (${r.rating}★)`).join(" | ")}`,
    );
  } else {
    factLines.push("Sourced review quotes: None — show verified rating/count only, never fabricate quotes or reviewer names.");
  }
  factLines.push(`Biggest current gap: ${l.audit.biggestGap}`);

  const orderedSectionLines = activeArchetype.sectionOrder.map(
    (slot, idx) => `${idx + 2}. ${sectionPromptLine(slot, l, recipe, copy, activeArchetype)}`,
  );

  const outputInstruction =
    platform === "lovable" || platform === "bolt"
      ? `OUTPUT: Single React + Tailwind page. No backend. ${copy.availability.hasPhotos ? "Use the sourced photo URLs listed above." : "Use Hairline-inspired inline SVG illustrations for visual slots — do not claim stock imagery as client photos."}`
      : platform === "claude-code"
        ? "OUTPUT: Next.js 15 app with App Router, Tailwind, and shadcn. Single landing page route with clean semantic sections and Suspense boundaries."
        : "OUTPUT: Static HTML + Tailwind CDN. Single index.html, self-contained.";

  const isIndianMarket =
    /\+91|\bindia\b|mumbai|delhi|bengaluru|bangalore|hyderabad|pune|chennai|kolkata|ahmedabad|jaipur|bandra/i.test(
      `${l.phone ?? ""} ${l.whatsapp ?? ""} ${l.city} ${l.address}`,
    );

  return `You are building a high-converting local-business website for a ${l.category} in ${l.city}.

# BUSINESS (SOURCED FACTS ONLY)
${factLines.join("\n")}

STRICT NO-INVENTION RULE: Use ONLY the sourced facts above. Do NOT invent missing years in business, prices, awards, opening hours, fake testimonials, or reviewer names.

# DESIGN & MOBILE CONVERSION
- Mobile-first. Hero H1 + primary CTA ("${recipe.ctaPrimary}") visible above the fold at 375px width.
- Sticky mobile bottom booking bar on <640px viewports with ${waDigits.length >= 7 ? `WhatsApp (${waLine})` : "primary enquiry"} and Call (${telLine}).
- Large display H1 (48-64px desktop, 30-36px mobile), generous whitespace, and clear visual hierarchy.
- Primary WhatsApp CTA: ${waLine} | Click-to-call header link: ${telLine}.

# LAYOUT ARCHETYPE — ${activeArchetype.name} (${activeArchetype.id})
- Structure: Hero \`${activeArchetype.heroKind}\` · Nav \`${activeArchetype.navKind}\` · Footer \`${activeArchetype.footerKind}\`
- Section sequence: ${activeArchetype.sectionOrder.join(" -> ")}
- Signature rule: ${activeArchetype.signatureRule}
- Signature detail (${sig.kind}): "${sig.title}" — ${sig.label}

# DESIGN SYSTEM — ${activeStyle.name} (${activeStyle.mode} mode)
- Palette: ${activeStyle.palette.join(", ")} (bg ${activeStyle.tokens.bg}, surface ${activeStyle.tokens.surface}, ink ${activeStyle.tokens.ink}, muted ${activeStyle.tokens.muted}, accent ${activeStyle.tokens.accent}, onAccent ${activeStyle.tokens.onAccent}, border ${activeStyle.tokens.border})
- Typography: Display "${displayFont}", Body "${bodyFont}" · Radius: ${activeStyle.radius}
- Direction: ${activeStyle.brief}
- Use this design system for visual style only. Do not copy any brand name, logo, or copy. Business name and content come only from lead data.

# MOTION & INTERACTIVITY
- Respect \`@media (prefers-reduced-motion: reduce)\` across all animations.
- \`IntersectionObserver\` scroll-reveal on sections, subtle slow hero depth zoom, interactive \`data-tab\` category switching on offerings, smooth \`<details>\` FAQ accordion, ${copy.availability.hasReviews ? "continuous review marquee track (grid fallback on reduced motion), " : ""}and animated numeric counters for verified stats.

# SECTIONS (in order)
1. Hero (${activeArchetype.heroKind}): "${copy.heroHeadline}" + proof badge ("${copy.proofBadge}") + "${recipe.ctaPrimary}" CTA + "${recipe.ctaSecondary}" CTA + signature \`${sig.kind}\` module.
${orderedSectionLines.join("\n")}
9. Footer: (${activeArchetype.footerKind}) — ${l.name}, ${l.address}, direct contact links, and quick section anchors.

# SEO & TECHNICAL
- HTML lang="${isIndianMarket ? "en-IN" : "en"}"
- Meta: "${l.name} | ${l.category} in ${l.city} | ${recipe.ctaPrimary}"
- JSON-LD structured data with \`"@type": "${recipe.schemaType}"\`: name, address, geo (${l.lat}, ${l.lng})${telDigits.length >= 7 ? `, telephone (${telDigits})` : ""}${copy.availability.hasHours ? ", openingHours" : ""}${copy.availability.hasRating ? ", aggregateRating" : ""}.
- All images \`<img loading="lazy" alt="...">\`.
- Lighthouse mobile 90+: minify, no blocking JS, fast first paint, accessible color contrast.

# COPY TONE
${isIndianMarket ? 'Warm, calm, confident, and specific to ' + recipe.label.toLowerCase() + '. Hindi/Hinglish allowed for trust phrases ("zaroorat padne pe call kariye"). Address common hesitations directly without filler.' : 'Warm, calm, confident, and specific to ' + recipe.label.toLowerCase() + '. Keep copy natural for local customers and address common hesitations directly without filler.'}

# CTA HIERARCHY
Primary: ${recipe.ctaPrimary} (WhatsApp). Secondary: ${recipe.ctaSecondary}. Tertiary: Google Maps directions.

${outputInstruction}

Generate now. Then list 3 sentences I can use to show the owner why this beats their current ${l.audit.hasWebsite ? "outdated site" : "Google listing only"}.`;
}

export function demoSiteHtml(
  l: RankedLead,
  style?: DesignStyle,
  archetype?: LayoutArchetype,
): string {
  const activeStyle = style ?? getDefaultStyleForLead(l.id, l.category);
  const activeArchetype = archetype ?? getDefaultArchetypeForLead(l.id);
  return renderDemoSiteHtml(l, activeStyle, activeArchetype);
}

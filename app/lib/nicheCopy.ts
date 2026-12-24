import { getNicheRecipe, type NicheKey } from "./nicheRecipes";
import type { RankedLead } from "./types";

export type LeadReviewItem = {
  author: string;
  rating: number;
  text: string;
  date?: string;
};

export type LeadMenuGroup = {
  category: string;
  items: string[];
};

export type LeadContentLike = RankedLead & {
  photos?: string[];
  reviews?: LeadReviewItem[];
  hours?: string[];
  attributes?: string[];
  priceLevel?: string;
  menuItems?: LeadMenuGroup[];
};

export type TrustRow = {
  label: string;
  value: string;
  highlight?: boolean;
};

export type NicheCopy = {
  nicheKey: NicheKey;
  cityShort: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  proofBadge: string;
  trustCardLabel: string;
  trustRows: TrustRow[];
  storyTitle: string;
  storyBody: string;
  highlights: string[];
  photos: string[];
  reviews: LeadReviewItem[];
  hours: string[];
  menuItems: LeadMenuGroup[];
  whatsappHref: string | null;
  telHref: string | null;
  mapsHref: string;
  availability: {
    hasPhotos: boolean;
    hasReviews: boolean;
    hasHours: boolean;
    hasYears: boolean;
    hasRating: boolean;
    hasReviewsCount: boolean;
    hasPriceLevel: boolean;
    hasMenuItems: boolean;
    hasAttributes: boolean;
    hasPhone: boolean;
    hasWhatsapp: boolean;
  };
};

function trustLabelForNiche(nicheKey: NicheKey): string {
  switch (nicheKey) {
    case "restaurant":
    case "cafe":
      return "Guest Proof";
    case "dentist":
    case "clinic":
      return "Patient Trust";
    case "gym":
      return "Member Proof";
    case "salon":
    case "spa":
    case "lawyer":
    case "coaching":
    case "general":
      return "Client Trust";
  }
}

function buildHeroHeadline(leadName: string, cityShort: string, nicheKey: NicheKey): string {
  switch (nicheKey) {
    case "restaurant":
      return `${leadName} — Dining & table reservations in ${cityShort}.`;
    case "cafe":
      return `${leadName} — Fresh brews & bakery in ${cityShort}.`;
    case "dentist":
      return `${leadName} — Gentle dental visits in ${cityShort}.`;
    case "salon":
      return `${leadName} — Hair, beauty & styling in ${cityShort}.`;
    case "spa":
      return `${leadName} — Restorative therapies in ${cityShort}.`;
    case "gym":
      return `${leadName} — Strength & coached training in ${cityShort}.`;
    case "lawyer":
      return `${leadName} — Direct legal counsel in ${cityShort}.`;
    case "coaching":
      return `${leadName} — Focused batches & mentoring in ${cityShort}.`;
    case "clinic":
      return `${leadName} — Attentive medical consultations in ${cityShort}.`;
    case "general":
      return `${leadName} — Local service in ${cityShort}.`;
  }
}

function nicheActionPhrase(nicheKey: NicheKey): string {
  switch (nicheKey) {
    case "restaurant":
      return "Reserve a table or ask about takeaway directly on WhatsApp.";
    case "cafe":
      return "Message on WhatsApp for table availability or fresh takeaway.";
    case "dentist":
      return "Check timings and confirm your dental slot directly on WhatsApp.";
    case "salon":
      return "Message on WhatsApp to reserve your preferred hair or beauty slot.";
    case "spa":
      return "Reserve a quiet therapy room directly on WhatsApp.";
    case "gym":
      return "Book your trial workout or check batch timings on WhatsApp.";
    case "lawyer":
      return "Schedule an appointment slot directly with our chambers on WhatsApp.";
    case "coaching":
      return "Enquire about batch timings or reserve a demo class on WhatsApp.";
    case "clinic":
      return "Check doctor timings and confirm your clinic token on WhatsApp.";
    case "general":
      return "Message directly on WhatsApp for timings, availability, and directions.";
  }
}

function buildStoryBody(
  lead: LeadContentLike,
  nicheKey: NicheKey,
  cityShort: string,
  years: number | undefined,
  attributes: string[],
): string {
  const recipe = getNicheRecipe(nicheKey);
  const categoryName = (lead.category || recipe.label).trim();
  const baseLocation = lead.address ? `located at ${lead.address}` : `serving ${cityShort}`;
  const yearsClause = years ? ` with ${years} years in ${cityShort}` : "";
  const attrClause = attributes.length > 0 ? ` Known locally for ${attributes.slice(0, 3).join(", ")}.` : "";

  switch (nicheKey) {
    case "restaurant":
      return `${lead.name} is a ${categoryName.toLowerCase()} ${baseLocation}${yearsClause}. Browse dishes from our kitchen, check open hours, and confirm your table directly on WhatsApp.${attrClause}`;
    case "cafe":
      return `${lead.name} is a neighbourhood ${categoryName.toLowerCase()} ${baseLocation}${yearsClause}. Drop in for coffee and freshly plated bakes, or message ahead on WhatsApp.${attrClause}`;
    case "dentist":
      return `${lead.name} provides dental consultations and treatments ${baseLocation}${yearsClause}. Every visit begins with a clear diagnosis and an unhurried explanation of options.${attrClause}`;
    case "salon":
      return `${lead.name} offers hair, beauty, and grooming services ${baseLocation}${yearsClause}. Connect on WhatsApp to check stylist availability and reserve your slot.${attrClause}`;
    case "spa":
      return `${lead.name} welcomes guests to a calm wellness space ${baseLocation}${yearsClause}. Choose a restorative therapy and book your private session over WhatsApp.${attrClause}`;
    case "gym":
      return `${lead.name} supports strength, conditioning, and guided fitness ${baseLocation}${yearsClause}. Visit the floor for a trial session or message on WhatsApp for batch schedules.${attrClause}`;
    case "lawyer":
      return `${lead.name} offers structured legal advisory and representation ${baseLocation}${yearsClause}. Reach out on WhatsApp or phone to arrange an initial consultation.${attrClause}`;
    case "coaching":
      return `${lead.name} guides students through concept-first teaching and steady practice ${baseLocation}${yearsClause}. Connect on WhatsApp for upcoming batch schedules and a demo session.${attrClause}`;
    case "clinic":
      return `${lead.name} serves patients ${baseLocation}${yearsClause}. Message on WhatsApp to check consultation timings and book an appointment without waiting.${attrClause}`;
    case "general":
      return `${lead.name} is a local ${categoryName.toLowerCase()} ${baseLocation}${yearsClause}. Reach out on WhatsApp or phone for timings, availability, and directions.${attrClause}`;
  }
}

function isSafeHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function buildNicheCopy(lead: LeadContentLike, nicheKey: NicheKey): NicheCopy {
  const recipe = getNicheRecipe(nicheKey);
  const cityShort = (lead.city ?? "").split(",")[0]?.trim() || lead.city || "Local";
  const categoryDisplay = (lead.category ?? "").trim() || recipe.label;

  const hasRating = typeof lead.rating === "number" && Number.isFinite(lead.rating) && lead.rating > 0;
  const hasReviewsCount =
    typeof lead.reviewsCount === "number" && Number.isFinite(lead.reviewsCount) && lead.reviewsCount > 0;
  const years =
    typeof lead.yearsInBusiness === "number" && Number.isFinite(lead.yearsInBusiness) && lead.yearsInBusiness > 0
      ? Math.floor(lead.yearsInBusiness)
      : undefined;

  const photos = Array.isArray(lead.photos)
    ? lead.photos
        .filter((p): p is string => typeof p === "string")
        .map((p) => p.trim())
        .filter(isSafeHttpsUrl)
    : [];
  const reviews = Array.isArray(lead.reviews)
    ? lead.reviews.filter((r) => r && typeof r.text === "string" && r.text.trim().length > 0)
    : [];
  const hours = Array.isArray(lead.hours)
    ? lead.hours.map((h) => h.trim()).filter(Boolean)
    : [];
  const attributes = Array.isArray(lead.attributes)
    ? lead.attributes.map((a) => a.trim()).filter(Boolean)
    : [];
  const menuItems = Array.isArray(lead.menuItems)
    ? lead.menuItems.filter((g) => g && g.category.trim().length > 0 && Array.isArray(g.items) && g.items.length > 0)
    : [];
  const priceLevel = typeof lead.priceLevel === "string" && lead.priceLevel.trim() ? lead.priceLevel.trim() : undefined;

  const waDigits = (lead.whatsapp ?? lead.phone ?? "").replace(/\D/g, "");
  const phoneSanitized = (lead.phone ?? "").replace(/[^0-9+()-]/g, "");
  const phoneDigitCount = phoneSanitized.replace(/\D/g, "").length;
  const whatsappHref = waDigits.length >= 7 ? `https://wa.me/${waDigits}` : null;
  const telHref = phoneDigitCount >= 7 ? `tel:${phoneSanitized}` : null;
  const mapsQuery = encodeURIComponent([lead.name, lead.address || lead.city].filter(Boolean).join(", "));
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  const proofParts: string[] = [];
  if (hasRating) proofParts.push(`${lead.rating!.toFixed(1)}★ Google`);
  if (hasReviewsCount) proofParts.push(`${lead.reviewsCount} reviews`);
  if (years) proofParts.push(`${years} yrs in ${cityShort}`);
  if (priceLevel) proofParts.push(priceLevel);

  const proofBadge =
    proofParts.length > 0 ? proofParts.join(" · ") : `${categoryDisplay} in ${cityShort}`;

  const subParts: string[] = [];
  if (hasRating && hasReviewsCount) {
    subParts.push(`Rated ${lead.rating!.toFixed(1)}★ across ${lead.reviewsCount} Google reviews in ${cityShort}.`);
  } else if (hasRating) {
    subParts.push(`Rated ${lead.rating!.toFixed(1)}★ on Google in ${cityShort}.`);
  } else if (hasReviewsCount) {
    subParts.push(`${lead.reviewsCount} Google reviews from ${cityShort} visitors.`);
  }
  if (years) {
    subParts.push(`${years} years serving ${cityShort}.`);
  }
  if (attributes.length > 0) {
    subParts.push(attributes.slice(0, 2).join(" · ") + ".");
  }
  subParts.push(nicheActionPhrase(nicheKey));

  const trustRows: TrustRow[] = [];
  if (hasRating) {
    trustRows.push({ label: "Google Rating", value: `${lead.rating!.toFixed(1)}★` });
  }
  if (hasReviewsCount) {
    trustRows.push({ label: "Reviews", value: `${lead.reviewsCount} on Google` });
  }
  if (years) {
    trustRows.push({ label: "Established", value: `${years} years in ${cityShort}` });
  }
  if (priceLevel) {
    trustRows.push({ label: "Price Range", value: priceLevel });
  }
  if (hours.length > 0) {
    trustRows.push({ label: "Hours", value: hours[0] });
  }
  if (whatsappHref) {
    trustRows.push({ label: "Direct Booking", value: "WhatsApp", highlight: true });
  } else if (telHref) {
    trustRows.push({ label: "Direct Enquiry", value: "Phone", highlight: true });
  }

  return {
    nicheKey,
    cityShort,
    heroEyebrow: `${categoryDisplay} · ${cityShort}`,
    heroHeadline: buildHeroHeadline(lead.name, cityShort, nicheKey),
    heroSubheadline: subParts.join(" "),
    proofBadge,
    trustCardLabel: trustLabelForNiche(nicheKey),
    trustRows,
    storyTitle: recipe.sectionTitles.story,
    storyBody: buildStoryBody(lead, nicheKey, cityShort, years, attributes),
    highlights: attributes,
    photos,
    reviews,
    hours,
    menuItems,
    whatsappHref,
    telHref,
    mapsHref,
    availability: {
      hasPhotos: photos.length > 0,
      hasReviews: reviews.length > 0,
      hasHours: hours.length > 0,
      hasYears: years !== undefined,
      hasRating,
      hasReviewsCount,
      hasPriceLevel: priceLevel !== undefined,
      hasMenuItems: menuItems.length > 0,
      hasAttributes: attributes.length > 0,
      hasPhone: telHref !== null,
      hasWhatsapp: whatsappHref !== null,
    },
  };
}

import type { FooterKind, HeroKind, LayoutArchetype, NavKind, SectionSlot } from "./demoArchetypes";
import type { DemoCustomCopy, DemoPageId } from "./demoTypes";
import type { DesignStyle } from "./designStyles";
import { buildNicheCopy, type LeadContentLike, type NicheCopy } from "./nicheCopy";
import {
  getNicheRecipe,
  hairlineSvg,
  resolveNicheKey,
  signatureSpec,
  type NicheKey,
  type NicheRecipe,
  type OfferingTab,
  type SignatureSpec,
} from "./nicheRecipes";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SINGLE_WEIGHT_FONTS = new Set(["DM Serif Display"]);

export function googleFontsHref(fonts: string[]): string {
  const unique = Array.from(new Set(fonts.map((f) => f.trim()).filter(Boolean)));
  if (unique.length === 0) return "";
  const families = unique
    .map((font) => {
      const encoded = encodeURIComponent(font).replace(/%20/g, "+");
      return SINGLE_WEIGHT_FONTS.has(font) ? `family=${encoded}` : `family=${encoded}:wght@400;500;600;700`;
    })
    .join("&");
  return `https://fonts.googleapis.com/css2?${families}&display=swap`;
}

function isSerifFont(font: string): boolean {
  return /serif|garamond|fraunces|playfair|newsreader|instrument/i.test(font);
}

export type RenderDemoOptions = {
  customCopy?: DemoCustomCopy | null;
  watermarked?: boolean;
};

type RenderContext = {
  lead: LeadContentLike;
  style: DesignStyle;
  archetype: LayoutArchetype;
  nicheKey: NicheKey;
  recipe: NicheRecipe;
  copy: NicheCopy;
  signature: SignatureSpec;
  watermarked: boolean;
  offeringsNavLabel: string;
  safeName: string;
  safeCategory: string;
  safeCity: string;
  safeCityShort: string;
  safeAddress: string;
  safePhone: string;
  ctaRadius: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  embedMapSrc: string;
};

function buildEmbedMapSrc(lead: LeadContentLike): string {
  const hasCoords =
    typeof lead.lat === "number" &&
    typeof lead.lng === "number" &&
    Number.isFinite(lead.lat) &&
    Number.isFinite(lead.lng) &&
    (lead.lat !== 0 || lead.lng !== 0);
  if (hasCoords) {
    return `https://maps.google.com/maps?q=${lead.lat},${lead.lng}&z=15&output=embed`;
  }
  const q = [lead.name, lead.address || lead.city].filter(Boolean).join(", ");
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}

function offeringsNavLabel(nicheKey: NicheKey): string {
  switch (nicheKey) {
    case "restaurant":
    case "cafe":
      return "Menu";
    case "dentist":
    case "clinic":
      return "Treatments";
    case "gym":
      return "Programs";
    case "coaching":
      return "Courses";
    case "lawyer":
      return "Practice Areas";
    default:
      return "Services";
  }
}

function buildContext(
  lead: LeadContentLike,
  style: DesignStyle,
  archetype: LayoutArchetype,
  opts?: RenderDemoOptions,
): RenderContext {
  const nicheKey = resolveNicheKey(lead.category);
  const baseRecipe = getNicheRecipe(nicheKey);
  const baseCopy = buildNicheCopy(lead, nicheKey);
  const cc = opts?.customCopy ?? null;

  // Clone recipe & copy before applying optional AI overrides so shared constants stay immutable.
  const recipe: NicheRecipe = cc
    ? {
        ...baseRecipe,
        ctaPrimary: cc.ctaPrimary ?? baseRecipe.ctaPrimary,
        ctaSecondary: cc.ctaSecondary ?? baseRecipe.ctaSecondary,
        offeringsSubtitle: cc.offeringsSubtitle ?? baseRecipe.offeringsSubtitle,
        faqs: cc.faqs && cc.faqs.length > 0 ? cc.faqs : baseRecipe.faqs,
      }
    : baseRecipe;

  const copy: NicheCopy = cc
    ? {
        ...baseCopy,
        heroHeadline: cc.heroHeadline ?? baseCopy.heroHeadline,
        heroSubheadline: cc.heroSubheadline ?? baseCopy.heroSubheadline,
        storyTitle: cc.storyTitle ?? baseCopy.storyTitle,
        storyBody: cc.storyBody ?? baseCopy.storyBody,
        proofBadge: cc.highlightNote ?? baseCopy.proofBadge,
      }
    : baseCopy;

  const signature = signatureSpec(archetype.id, nicheKey, lead);
  const tags = style.moodTags.map((m) => m.toLowerCase());
  const isEditorial = tags.some((m) => ["editorial", "classic", "authoritative", "artisan", "botanical"].includes(m));
  const ctaRadius = archetype.footerKind === "hairline" ? "var(--ds-radius)" : isEditorial ? "9999px" : "var(--ds-radius)";

  const safeName = escapeHtml(lead.name);
  const safeCategory = escapeHtml(lead.category || recipe.label);
  const safeCity = escapeHtml(lead.city || copy.cityShort);
  const safeCityShort = escapeHtml(copy.cityShort);
  const safeAddress = escapeHtml(lead.address || copy.cityShort);
  const safePhone = escapeHtml(lead.phone ?? "");

  const primaryHref = copy.whatsappHref ?? copy.telHref ?? copy.mapsHref;
  const primaryLabel = copy.whatsappHref
    ? recipe.ctaPrimary
    : copy.telHref
      ? `${recipe.ctaSecondary} ${safePhone}`
      : "Directions";

  const secondaryHref = copy.telHref && copy.whatsappHref ? copy.telHref : copy.mapsHref;
  const secondaryLabel =
    copy.telHref && copy.whatsappHref ? `${recipe.ctaSecondary} ${safePhone || "now"}` : "Directions";

  return {
    lead,
    style,
    archetype,
    nicheKey,
    recipe,
    copy,
    signature,
    watermarked: Boolean(opts?.watermarked),
    offeringsNavLabel: offeringsNavLabel(nicheKey),
    safeName,
    safeCategory,
    safeCity,
    safeCityShort,
    safeAddress,
    safePhone,
    ctaRadius,
    primaryHref,
    primaryLabel,
    secondaryHref,
    secondaryLabel,
    embedMapSrc: buildEmbedMapSrc(lead),
  };
}

function renderVisualBlock(ctx: RenderContext, opts: { aspectClass?: string; eager?: boolean } = {}): string {
  const aspect = opts.aspectClass ?? "aspect-[4/3]";
  const loading = opts.eager ? "eager" : "lazy";
  if (ctx.copy.availability.hasPhotos) {
    const src = escapeHtml(ctx.copy.photos[0]);
    return `
      <div class="relative overflow-hidden ${aspect}" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
        <img src="${src}" alt="${ctx.safeName} — ${ctx.safeCategory} in ${ctx.safeCityShort}" loading="${loading}" class="w-full h-full object-cover hero-media-zoom" />
        <div class="absolute inset-x-0 bottom-0 px-3.5 py-2 text-[11px] font-medium flex items-center justify-between" style="background:linear-gradient(180deg,transparent,rgba(0,0,0,0.68));color:#ffffff">
          <span>${ctx.safeName}</span>
          <span>${ctx.safeCityShort}</span>
        </div>
      </div>`;
  }

  return `
    <div class="p-5 flex flex-col justify-between ${aspect}" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)" data-signature="hairline-illustration">
      <div class="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]" style="color:var(--ds-muted)">
        <span>${escapeHtml(ctx.recipe.label)} Visual</span>
        <span>${ctx.safeCityShort}</span>
      </div>
      <div class="my-auto py-2 hero-media-zoom">${hairlineSvg(ctx.nicheKey)}</div>
      <div class="flex items-center justify-between text-xs pt-2" style="border-top:1px solid var(--ds-border);color:var(--ds-muted)">
        <span class="truncate">${ctx.safeName}</span>
        <span class="shrink-0 font-medium" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.proofBadge.split("·")[0]?.trim() || ctx.safeCityShort)}</span>
      </div>
    </div>`;
}

function renderSignatureModule(ctx: RenderContext): string {
  const sig = ctx.signature;
  if (sig.kind === "ticket-stub") {
    return `
      <div class="ticket-stub p-5" data-signature="ticket-stub" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
        <div class="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.2em]" style="color:var(--ds-muted)">
          <span>${escapeHtml(sig.label)}</span>
          <span style="color:var(--ds-accent)">● Direct</span>
        </div>
        <div class="mt-3 text-lg font-semibold leading-snug" style="font-family:var(--ds-font-display)">${escapeHtml(sig.title)}</div>
        <div class="mt-3 pt-3 text-xs space-y-1.5" style="border-top:1px dashed var(--ds-border);color:var(--ds-muted)">
          <div class="flex justify-between gap-2"><span>Location</span><span class="font-medium text-right" style="color:var(--ds-ink)">${ctx.safeCityShort}</span></div>
          ${ctx.copy.availability.hasRating ? `<div class="flex justify-between gap-2"><span>Google Rating</span><span class="font-medium" style="color:var(--ds-accent)">${ctx.lead.rating!.toFixed(1)}★</span></div>` : ""}
          ${ctx.copy.availability.hasHours ? `<div class="flex justify-between gap-2"><span>Hours</span><span class="font-medium text-right" style="color:var(--ds-ink)">${escapeHtml(ctx.copy.hours[0])}</span></div>` : ""}
        </div>
      </div>`;
  }

  if (sig.kind === "area-typography") {
    return `
      <div class="px-5 py-4 overflow-hidden" data-signature="area-typography" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
        <div class="text-[10px] uppercase tracking-[0.22em]" style="color:var(--ds-muted)">${escapeHtml(sig.label)}</div>
        <div class="mt-1 text-4xl sm:text-5xl font-bold tracking-[-0.04em] leading-none select-none truncate" style="font-family:var(--ds-font-display);color:color-mix(in srgb, var(--ds-accent) 26%, var(--ds-ink))">
          ${escapeHtml(sig.title)}
        </div>
      </div>`;
  }

  if (sig.kind === "comparison-card") {
    const rows = ctx.copy.trustRows.slice(0, 4);
    return `
      <div class="p-5" data-signature="comparison-card" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius);border-top:3px solid var(--ds-accent)">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-semibold uppercase tracking-[0.18em]" style="color:var(--ds-muted)">${escapeHtml(sig.title)}</span>
          <span class="text-[11px] font-semibold px-2 py-0.5" style="background:color-mix(in srgb, var(--ds-accent) 14%, transparent);color:var(--ds-accent);border-radius:9999px">${escapeHtml(sig.label)}</span>
        </div>
        <div class="mt-4 divide-y text-xs" style="border-color:var(--ds-border)">
          ${rows
            .map(
              (r) => `<div class="py-2 flex items-center justify-between gap-3" style="border-color:var(--ds-border)">
                <span style="color:var(--ds-muted)">${escapeHtml(r.label)}</span>
                <span class="font-semibold text-right" style="color:${r.highlight ? "var(--ds-accent)" : "var(--ds-ink)"}">${escapeHtml(r.value)}</span>
              </div>`,
            )
            .join("")}
        </div>
      </div>`;
  }

  if (sig.kind === "menu-ledger") {
    const previewGroups = ctx.copy.availability.hasMenuItems
      ? ctx.copy.menuItems.slice(0, 2).map((g) => ({ title: g.category, count: g.items.length }))
      : ctx.recipe.offeringTabs.slice(0, 3).map((t) => ({ title: t.tab, count: t.items.length }));
    return `
      <div class="p-5" data-signature="menu-ledger" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
        <div class="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]" style="color:var(--ds-muted)">
          <span>${escapeHtml(sig.label)}</span>
          <span style="color:var(--ds-accent)">${escapeHtml(sig.title)}</span>
        </div>
        <div class="mt-3 divide-y text-xs" style="border-color:var(--ds-border)">
          ${previewGroups
            .map(
              (g, idx) => `<div class="ledger-row py-2 flex items-center justify-between" style="border-color:var(--ds-border)">
                <span class="font-medium">0${idx + 1} · ${escapeHtml(g.title)}</span>
                <span style="color:var(--ds-muted)">${g.count} ${g.count === 1 ? "entry" : "entries"}</span>
              </div>`,
            )
            .join("")}
        </div>
      </div>`;
  }

  return `
    <div class="p-4" data-signature="hairline-illustration" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
      <div class="text-[10px] uppercase tracking-[0.18em] mb-2" style="color:var(--ds-muted)">${escapeHtml(sig.label)}</div>
      <div class="max-w-[260px] mx-auto">${sig.svgHtml ?? hairlineSvg(ctx.nicheKey)}</div>
    </div>`;
}

function getNavPages(ctx: RenderContext): Array<{ id: DemoPageId; label: string; hash: string }> {
  return [
    { id: "home", label: "Home", hash: "#/" },
    { id: "offerings", label: ctx.offeringsNavLabel, hash: "#/services" },
    { id: "reviews", label: "Reviews", hash: "#/reviews" },
    { id: "about", label: "About", hash: "#/about" },
    { id: "contact", label: "Contact", hash: "#/contact" },
  ];
}

function renderMobilePageBar(ctx: RenderContext): string {
  const pages = getNavPages(ctx);
  return `
    <nav aria-label="Demo pages" class="md:hidden flex items-center gap-1 overflow-x-auto px-3 py-2" style="background:var(--ds-surface);border-bottom:1px solid var(--ds-border)">
      ${pages
        .map(
          (pg, idx) => `<a href="${pg.hash}" data-nav-page="${pg.id}" aria-current="${idx === 0 ? "page" : "false"}" class="demo-nav-link shrink-0 px-3 py-1 text-xs font-medium transition" style="border-radius:9999px;${idx === 0 ? "background:var(--ds-accent);color:var(--ds-on-accent);" : "color:var(--ds-muted);"}">${escapeHtml(pg.label)}</a>`,
        )
        .join("")}
    </nav>`;
}

function renderNav(ctx: RenderContext): string {
  const kind: NavKind = ctx.archetype.navKind;
  const pages = getNavPages(ctx);
  const secLinks = pages
    .map(
      (pg, idx) => `<a href="${pg.hash}" data-nav-page="${pg.id}" aria-current="${idx === 0 ? "page" : "false"}" class="demo-nav-link text-xs font-medium hover:opacity-80 transition whitespace-nowrap px-2.5 py-1" style="border-radius:9999px;${idx === 0 ? "background:color-mix(in srgb, var(--ds-accent) 12%, transparent);color:var(--ds-accent);" : "color:var(--ds-muted);"}">${escapeHtml(pg.label)}</a>`,
    )
    .join("");
  const mobileBar = renderMobilePageBar(ctx);

  if (kind === "utility-bar") {
    const utilityRight = ctx.copy.availability.hasHours
      ? escapeHtml(ctx.copy.hours[0])
      : ctx.safeAddress;
    return `
      <header data-nav="utility-bar" style="background:var(--ds-surface);border-bottom:1px solid var(--ds-border)">
        <div class="text-[11px] py-1.5 px-4 sm:px-6" style="background:color-mix(in srgb, var(--ds-accent) 8%, var(--ds-bg));border-bottom:1px solid var(--ds-border);color:var(--ds-muted)">
          <div class="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <span class="truncate">${ctx.safeCategory} · ${ctx.safeCityShort}</span>
            <span class="hidden sm:inline truncate">${utilityRight}</span>
          </div>
        </div>
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <a href="#" class="font-semibold tracking-tight truncate text-sm sm:text-base" style="font-family:var(--ds-font-display)">${ctx.safeName}</a>
          <nav class="hidden md:flex items-center gap-5">${secLinks}</nav>
          <div class="flex items-center gap-2.5 shrink-0">
            ${ctx.safePhone ? `<a href="${escapeHtml(ctx.copy.telHref ?? "#")}" class="hidden sm:inline text-xs font-medium hover:opacity-75" style="color:var(--ds-muted)">${ctx.safePhone}</a>` : ""}
            <a href="${escapeHtml(ctx.primaryHref)}" class="text-xs font-semibold px-3.5 py-2 transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)}</a>
          </div>
        </div>
        ${mobileBar}
      </header>`;
  }

  if (kind === "centered") {
    return `
      <header data-nav="centered" style="background:var(--ds-surface);border-bottom:1px solid var(--ds-border)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 md:grid-cols-3 items-center gap-3">
          <nav class="hidden md:flex items-center gap-1">${secLinks}</nav>
          <div class="md:text-center min-w-0">
            <a href="#/" data-nav-page="home" class="font-semibold tracking-tight text-base sm:text-lg truncate block" style="font-family:var(--ds-font-display)">${ctx.safeName}</a>
            <span class="text-[10px] uppercase tracking-[0.2em] block" style="color:var(--ds-muted)">${ctx.safeCityShort}</span>
          </div>
          <div class="flex items-center justify-end gap-2.5">
            ${ctx.safePhone ? `<a href="${escapeHtml(ctx.copy.telHref ?? "#")}" class="hidden sm:inline text-xs font-medium" style="color:var(--ds-muted)">${ctx.safePhone}</a>` : ""}
            <a href="${escapeHtml(ctx.primaryHref)}" class="text-xs font-semibold px-3.5 py-2 transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)}</a>
          </div>
        </div>
        ${mobileBar}
      </header>`;
  }

  if (kind === "editorial") {
    return `
      <header data-nav="editorial" style="background:var(--ds-bg);border-bottom:1px solid var(--ds-border)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-end justify-between gap-4">
          <div class="min-w-0">
            <div class="text-[10px] uppercase tracking-[0.22em]" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.heroEyebrow)}</div>
            <a href="#/" data-nav-page="home" class="font-semibold text-lg sm:text-xl tracking-tight truncate block mt-0.5" style="font-family:var(--ds-font-display)">${ctx.safeName}</a>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <nav class="hidden md:flex items-center gap-1">${secLinks}</nav>
            <a href="${escapeHtml(ctx.primaryHref)}" class="text-xs font-semibold px-4 py-2 transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)}</a>
          </div>
        </div>
        ${mobileBar}
      </header>`;
  }

  // minimal
  return `
    <header data-nav="minimal" style="background:var(--ds-bg);border-bottom:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <a href="#/" data-nav-page="home" class="flex items-center gap-2 min-w-0">
          <span class="inline-block w-2 h-2 shrink-0" style="background:var(--ds-accent);border-radius:9999px"></span>
          <span class="font-semibold tracking-tight truncate text-sm sm:text-base">${ctx.safeName}</span>
        </a>
        <nav class="hidden md:flex items-center gap-1">${secLinks}</nav>
        <div class="flex items-center gap-3 shrink-0">
          ${ctx.safePhone ? `<a href="${escapeHtml(ctx.copy.telHref ?? "#")}" class="hidden sm:inline text-xs font-medium hover:opacity-75" style="color:var(--ds-muted)">${ctx.safePhone}</a>` : ""}
          <a href="${escapeHtml(ctx.primaryHref)}" class="text-xs font-semibold px-3.5 py-1.5 transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)}</a>
        </div>
      </div>
      ${mobileBar}
    </header>`;
}

function renderHeroCtas(ctx: RenderContext, centered = false): string {
  return `
    <div class="mt-6 flex flex-wrap gap-2.5 ${centered ? "justify-center" : ""}">
      <a href="${escapeHtml(ctx.primaryHref)}" class="font-semibold px-5 sm:px-6 py-3 text-sm tracking-wide transition hover:opacity-90 inline-flex items-center gap-2" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)} →</a>
      <a href="${escapeHtml(ctx.secondaryHref)}" class="px-5 py-3 text-sm font-medium tracking-wide transition hover:opacity-80 inline-flex items-center" style="border:1px solid var(--ds-border);color:var(--ds-ink);background:var(--ds-surface);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.secondaryLabel)}</a>
    </div>`;
}

function renderHero(ctx: RenderContext): string {
  const kind: HeroKind = ctx.archetype.heroKind;
  const proofPill = `<div class="inline-flex items-center gap-2 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em]" style="background:var(--ds-surface);border:1px solid var(--ds-border);color:var(--ds-muted);border-radius:9999px"><span class="inline-block w-2 h-2 rounded-full" style="background:var(--ds-accent)"></span><span>${escapeHtml(ctx.copy.proofBadge)}</span></div>`;

  if (kind === "split") {
    return `
      <section data-hero="split" style="background-image:linear-gradient(180deg,color-mix(in srgb,var(--ds-accent) 4%,transparent) 0%,transparent 65%)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16 grid lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-7">
            ${proofPill}
            <h1 class="text-3xl sm:text-5xl font-semibold mt-4 leading-[1.06] tracking-[-0.025em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
            <p class="mt-4 text-sm sm:text-base max-w-xl leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroSubheadline)}</p>
            ${renderHeroCtas(ctx)}
          </div>
          <div class="lg:col-span-5 space-y-4">
            ${renderVisualBlock(ctx, { eager: true })}
            ${renderSignatureModule(ctx)}
          </div>
        </div>
      </section>`;
  }

  if (kind === "full-bleed") {
    const bgPhoto = ctx.copy.availability.hasPhotos ? escapeHtml(ctx.copy.photos[0]) : "";
    const bgLayer = bgPhoto
      ? `<img src="${bgPhoto}" alt="${ctx.safeName} in ${ctx.safeCityShort}" loading="eager" class="absolute inset-0 w-full h-full object-cover hero-media-zoom" />
         <div class="absolute inset-0" style="background:linear-gradient(180deg,rgba(10,14,20,0.68) 0%,rgba(10,14,20,0.78) 100%)"></div>`
      : `<div class="absolute inset-0" style="background:radial-gradient(circle at 75% 22%, color-mix(in srgb, var(--ds-accent) 22%, transparent), transparent 54%), var(--ds-surface)"></div>
         <div class="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none"><div class="w-[340px] max-w-[85%]">${hairlineSvg(ctx.nicheKey)}</div></div>`;
    const fgInk = bgPhoto ? "#ffffff" : "var(--ds-ink)";
    const fgMuted = bgPhoto ? "rgba(255,255,255,0.84)" : "var(--ds-muted)";
    return `
      <section data-hero="full-bleed" class="relative overflow-hidden min-h-[380px] sm:min-h-[480px] flex items-center" style="border-bottom:1px solid var(--ds-border)">
        ${bgLayer}
        <div class="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-20 text-center w-full">
          <div class="inline-flex items-center gap-2 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]" style="background:color-mix(in srgb, var(--ds-accent) 22%, transparent);color:${bgPhoto ? "#ffffff" : "var(--ds-accent)"};border:1px solid color-mix(in srgb, var(--ds-accent) 45%, transparent);border-radius:9999px">
            ${escapeHtml(ctx.copy.proofBadge)}
          </div>
          <h1 class="text-3xl sm:text-6xl font-semibold mt-4 leading-[1.04] tracking-[-0.025em]" style="color:${fgInk}">${escapeHtml(ctx.copy.heroHeadline)}</h1>
          <p class="mt-4 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed" style="color:${fgMuted}">${escapeHtml(ctx.copy.heroSubheadline)}</p>
          <div class="mt-6 flex flex-wrap gap-2.5 justify-center">
            <a href="${escapeHtml(ctx.primaryHref)}" class="font-semibold px-6 py-3 text-sm transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:9999px">${escapeHtml(ctx.primaryLabel)} →</a>
            <a href="${escapeHtml(ctx.secondaryHref)}" class="px-5 py-3 text-sm font-medium transition hover:opacity-85" style="border:1px solid ${bgPhoto ? "rgba(255,255,255,0.45)" : "var(--ds-border)"};color:${fgInk};background:${bgPhoto ? "rgba(255,255,255,0.1)" : "var(--ds-surface)"};border-radius:9999px">${escapeHtml(ctx.secondaryLabel)}</a>
          </div>
          <div class="mt-7 max-w-md mx-auto text-left">
            ${renderSignatureModule(ctx)}
          </div>
        </div>
      </section>`;
  }

  if (kind === "compact-tabs") {
    const tabLabels = (ctx.copy.availability.hasMenuItems
      ? ctx.copy.menuItems.map((g) => g.category)
      : ctx.recipe.offeringTabs.map((t) => t.tab)
    ).slice(0, 4);
    return `
      <section data-hero="compact-tabs" style="background:var(--ds-surface);border-bottom:1px solid var(--ds-border)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-11">
          <div class="grid md:grid-cols-12 gap-6 items-end">
            <div class="md:col-span-8">
              ${proofPill}
              <h1 class="text-3xl sm:text-5xl font-semibold mt-3 leading-[1.06] tracking-[-0.02em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
              <p class="mt-3 text-sm sm:text-base max-w-2xl" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroSubheadline)}</p>
              ${renderHeroCtas(ctx)}
            </div>
            <div class="md:col-span-4">
              ${renderSignatureModule(ctx)}
            </div>
          </div>
          <div class="mt-6 pt-4 flex flex-wrap items-center gap-2" style="border-top:1px solid var(--ds-border)">
            <span class="text-[11px] uppercase tracking-[0.16em] mr-1" style="color:var(--ds-muted)">Jump to:</span>
            ${tabLabels
              .map(
                (label, idx) => `<a href="#sec-offerings" data-jump-tab="${idx}" class="text-xs font-medium px-3 py-1.5 transition hover:opacity-85" style="background:var(--ds-bg);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">${escapeHtml(label)}</a>`,
              )
              .join("")}
            <a href="#sec-location" class="text-xs font-medium px-3 py-1.5 transition hover:opacity-85" style="color:var(--ds-accent);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">Timings &amp; Map</a>
          </div>
        </div>
      </section>`;
  }

  if (kind === "trust-card") {
    return `
      <section data-hero="trust-card" style="background-image:linear-gradient(180deg,color-mix(in srgb,var(--ds-accent) 4%,transparent) 0%,transparent 70%)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16 grid md:grid-cols-12 gap-8 items-center">
          <div class="md:col-span-7">
            ${proofPill}
            <h1 class="text-3xl sm:text-5xl font-semibold mt-4 leading-[1.07] tracking-[-0.02em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
            <p class="mt-4 text-sm sm:text-base max-w-xl leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroSubheadline)}</p>
            ${
              ctx.copy.availability.hasAttributes
                ? `<div class="mt-4 flex flex-wrap gap-1.5">${ctx.copy.highlights
                    .slice(0, 4)
                    .map(
                      (attr) => `<span class="text-[11px] px-2.5 py-1" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:9999px;color:var(--ds-ink)">✓ ${escapeHtml(attr)}</span>`,
                    )
                    .join("")}</div>`
                : ""
            }
            ${renderHeroCtas(ctx)}
          </div>
          <div class="md:col-span-5">
            ${renderSignatureModule(ctx)}
          </div>
        </div>
      </section>`;
  }

  if (kind === "masonry") {
    const photos = ctx.copy.photos.slice(0, 3);
    const tileMarkup =
      photos.length >= 2
        ? `<div class="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-6 items-stretch">
            ${photos
              .map(
                (src, i) => `<div class="overflow-hidden ${i === 1 ? "sm:translate-y-2" : ""} aspect-[4/3]" style="border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
                  <img src="${escapeHtml(src)}" alt="${ctx.safeName} view ${i + 1}" loading="${i === 0 ? "eager" : "lazy"}" class="w-full h-full object-cover hero-media-zoom" />
                </div>`,
              )
              .join("")}
            <div class="flex flex-col justify-center">${renderSignatureModule(ctx)}</div>
          </div>`
        : `<div class="grid sm:grid-cols-3 gap-3 mt-6 items-stretch">
            <div class="sm:col-span-2">${renderVisualBlock(ctx, { aspectClass: "aspect-[16/9]", eager: true })}</div>
            <div class="flex flex-col justify-between gap-3">
              ${renderSignatureModule(ctx)}
              <div class="p-4" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
                <div class="text-[10px] uppercase tracking-[0.18em]" style="color:var(--ds-muted)">Neighbourhood Frame</div>
                <div class="text-xs font-medium mt-1.5">${ctx.safeAddress}</div>
              </div>
            </div>
          </div>`;

    return `
      <section data-hero="masonry">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div class="max-w-2xl">
              ${proofPill}
              <h1 class="text-3xl sm:text-5xl font-semibold mt-3 leading-[1.06] tracking-[-0.02em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
              <p class="mt-3 text-sm sm:text-base" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroSubheadline)}</p>
            </div>
            <div class="shrink-0">${renderHeroCtas(ctx)}</div>
          </div>
          ${tileMarkup}
        </div>
      </section>`;
  }

  if (kind === "offer-banner") {
    return `
      <section data-hero="offer-banner">
        <div class="py-2.5 px-4 sm:px-6 text-xs font-medium text-center" style="background:var(--ds-accent);color:var(--ds-on-accent)">
          <span>${escapeHtml(ctx.copy.proofBadge)}</span>
          <span class="mx-2 opacity-70">·</span>
          <a href="${escapeHtml(ctx.primaryHref)}" class="underline font-semibold">${escapeHtml(ctx.primaryLabel)}</a>
        </div>
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14 grid md:grid-cols-12 gap-7 items-center">
          <div class="md:col-span-7">
            <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.heroEyebrow)}</div>
            <h1 class="text-3xl sm:text-5xl font-bold mt-3 leading-[1.05] tracking-[-0.025em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
            <p class="mt-4 text-sm sm:text-base leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroSubheadline)}</p>
            ${renderHeroCtas(ctx)}
          </div>
          <div class="md:col-span-5">
            ${renderSignatureModule(ctx)}
          </div>
        </div>
      </section>`;
  }

  if (kind === "heritage") {
    return `
      <section data-hero="heritage" class="py-6 sm:py-12 px-4 sm:px-6">
        <div class="max-w-5xl mx-auto p-5 sm:p-10" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius);outline:1px solid var(--ds-border);outline-offset:6px">
          <div class="text-center max-w-3xl mx-auto">
            <div class="text-[11px] uppercase tracking-[0.24em]" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.heroEyebrow)}</div>
            <h1 class="text-3xl sm:text-5xl font-medium mt-3 leading-[1.08] tracking-[-0.015em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
            <p class="mt-4 text-sm sm:text-base leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.storyBody)}</p>
            ${renderHeroCtas(ctx, true)}
          </div>
          <div class="mt-7 grid sm:grid-cols-12 gap-4 items-center">
            <div class="sm:col-span-8">${renderVisualBlock(ctx, { aspectClass: "aspect-[16/9]", eager: true })}</div>
            <div class="sm:col-span-4">${renderSignatureModule(ctx)}</div>
          </div>
        </div>
      </section>`;
  }

  // swiss-type
  return `
    <section data-hero="swiss-type" style="border-bottom:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
        ${renderSignatureModule(ctx)}
        <div class="mt-5 grid md:grid-cols-12 gap-6 pt-5" style="border-top:1px solid var(--ds-border)">
          <div class="md:col-span-8 md:pr-6" style="border-color:var(--ds-border)">
            <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroEyebrow)}</div>
            <h1 class="text-3xl sm:text-5xl font-bold mt-2 leading-[1.02] tracking-[-0.03em]">${escapeHtml(ctx.copy.heroHeadline)}</h1>
            <p class="mt-4 text-sm sm:text-base max-w-xl" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.heroSubheadline)}</p>
            ${renderHeroCtas(ctx)}
          </div>
          <div class="md:col-span-4 flex flex-col justify-between gap-3 p-4" style="background:var(--ds-surface);border:1px solid var(--ds-border)">
            <div>
              <div class="text-[10px] uppercase tracking-[0.18em]" style="color:var(--ds-muted)">Verified Record</div>
              <div class="text-sm font-semibold mt-1">${escapeHtml(ctx.copy.proofBadge)}</div>
            </div>
            <div class="text-xs pt-3" style="border-top:1px solid var(--ds-border);color:var(--ds-muted)">${ctx.safeAddress}</div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderProofSection(ctx: RenderContext): string {
  type StatCard = {
    valueText: string;
    label: string;
    accent?: boolean;
    countTo?: number;
    decimals?: number;
    suffix?: string;
  };
  const stats: StatCard[] = [];

  if (ctx.copy.availability.hasRating) {
    stats.push({
      valueText: `${ctx.lead.rating!.toFixed(1)}★`,
      label: "Google Rating",
      accent: true,
      countTo: ctx.lead.rating!,
      decimals: 1,
      suffix: "★",
    });
  }
  if (ctx.copy.availability.hasReviewsCount) {
    stats.push({
      valueText: `${ctx.lead.reviewsCount}`,
      label: "Google Reviews",
      countTo: ctx.lead.reviewsCount!,
      decimals: 0,
      suffix: "",
    });
  }
  if (ctx.copy.availability.hasYears) {
    stats.push({
      valueText: `${ctx.lead.yearsInBusiness}+`,
      label: `Years in ${ctx.safeCityShort}`,
      countTo: ctx.lead.yearsInBusiness!,
      decimals: 0,
      suffix: "+",
    });
  } else if (typeof ctx.lead.photosCount === "number" && ctx.lead.photosCount > 0) {
    stats.push({
      valueText: `${ctx.lead.photosCount}`,
      label: "Google Maps Photos",
      countTo: ctx.lead.photosCount,
      decimals: 0,
      suffix: "",
    });
  } else if (ctx.copy.availability.hasPriceLevel) {
    stats.push({
      valueText: ctx.lead.priceLevel!,
      label: "Typical Price Tier",
    });
  } else {
    stats.push({
      valueText: ctx.copy.availability.hasWhatsapp ? "WhatsApp" : "Direct",
      label: "Booking Desk",
      accent: true,
    });
  }

  return `
    <section id="sec-proof" data-section="proof" data-reveal style="background:var(--ds-surface);border-top:1px solid var(--ds-border);border-bottom:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.trustCardLabel)}</div>
          <h2 class="text-xl sm:text-2xl font-medium tracking-tight">${escapeHtml(ctx.recipe.sectionTitles.proof)}</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          ${stats
            .map((st) => {
              const counterAttrs =
                st.countTo !== undefined
                  ? `data-count-to="${st.countTo}" data-count-decimals="${st.decimals ?? 0}" data-count-suffix="${escapeHtml(st.suffix ?? "")}"`
                  : "";
              return `<div class="p-4 sm:p-5 text-center" style="background:var(--ds-bg);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
                <div class="text-3xl sm:text-4xl font-semibold tracking-tight" ${counterAttrs} style="font-family:var(--ds-font-display);color:${st.accent ? "var(--ds-accent)" : "var(--ds-ink)"}">${escapeHtml(st.valueText)}</div>
                <div class="text-[11px] uppercase tracking-[0.18em] mt-1.5" style="color:var(--ds-muted)">${escapeHtml(st.label)}</div>
              </div>`;
            })
            .join("")}
        </div>
      </div>
    </section>`;
}

function renderOfferingsSection(ctx: RenderContext): string {
  const tabs: OfferingTab[] = ctx.copy.availability.hasMenuItems
    ? ctx.copy.menuItems.map((group) => ({
        tab: group.category,
        items: group.items.map((itemName) => ({
          title: itemName,
          detail: `${ctx.safeCategory} specialty available for direct enquiry.`,
        })),
      }))
    : ctx.recipe.offeringTabs;

  const isLedger = ctx.archetype.id === "menu-first" || ctx.archetype.id === "minimal-swiss";

  return `
    <section id="sec-offerings" data-section="offerings" data-reveal class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.recipe.sectionTitles.offerings)}</div>
          <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-1.5">${escapeHtml(ctx.recipe.offeringsTitle)}</h2>
          <p class="text-sm mt-2 max-w-xl" style="color:var(--ds-muted)">${escapeHtml(ctx.recipe.offeringsSubtitle)}</p>
        </div>
        ${ctx.copy.availability.hasPriceLevel ? `<div class="text-xs font-medium px-3 py-1.5 self-start" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:9999px;color:var(--ds-ink)">Price Tier: ${escapeHtml(ctx.lead.priceLevel!)}</div>` : ""}
      </div>

      <div class="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="${escapeHtml(ctx.recipe.offeringsTitle)}">
        ${tabs
          .map(
            (t, idx) => `<button type="button" role="tab" aria-selected="${idx === 0 ? "true" : "false"}" data-tab="${idx}" class="tab-btn px-4 py-2 text-xs sm:text-sm font-medium transition cursor-pointer" style="border-radius:${ctx.ctaRadius};border:1px solid var(--ds-border);${idx === 0 ? "background:var(--ds-accent);color:var(--ds-on-accent);border-color:var(--ds-accent);" : "background:var(--ds-surface);color:var(--ds-ink);"}">${escapeHtml(t.tab)}</button>`,
          )
          .join("")}
      </div>

      <div class="mt-6">
        ${tabs
          .map(
            (t, idx) => `<div role="tabpanel" data-panel="${idx}" class="tab-panel ${idx === 0 ? "is-active" : "hidden"} ${isLedger ? "divide-y" : "grid sm:grid-cols-2 lg:grid-cols-3 gap-4"}" style="${isLedger ? "background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius);border-color:var(--ds-border)" : ""}">
              ${t.items
                .map((item, itemIdx) =>
                  isLedger
                    ? `<div class="ledger-row p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2" style="border-color:var(--ds-border)">
                        <div class="flex items-baseline gap-3">
                          <span class="text-[11px] font-semibold uppercase tracking-[0.16em]" style="color:var(--ds-accent)">0${itemIdx + 1}</span>
                          <span class="font-semibold text-base">${escapeHtml(item.title)}</span>
                        </div>
                        <p class="text-xs sm:text-sm sm:max-w-md" style="color:var(--ds-muted)">${escapeHtml(item.detail)}</p>
                      </div>`
                    : `<div class="p-5 transition" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
                        <div class="flex items-center justify-between">
                          <span class="text-[11px] font-semibold uppercase tracking-[0.16em]" style="color:var(--ds-accent)">0${itemIdx + 1}</span>
                          <span class="w-1.5 h-1.5 rounded-full" style="background:var(--ds-accent)"></span>
                        </div>
                        <h3 class="font-semibold tracking-tight mt-2.5 text-base">${escapeHtml(item.title)}</h3>
                        <p class="text-xs mt-1.5 leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(item.detail)}</p>
                      </div>`,
                )
                .join("")}
            </div>`,
          )
          .join("")}
      </div>
    </section>`;
}

function renderStorySection(ctx: RenderContext): string {
  return `
    <section id="sec-story" data-section="story" data-reveal style="border-top:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid md:grid-cols-12 gap-8 items-start">
        <div class="md:col-span-7">
          <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.recipe.label)}</div>
          <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-1.5">${escapeHtml(ctx.copy.storyTitle)}</h2>
          <p class="mt-4 text-sm sm:text-base leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.storyBody)}</p>
          ${
            ctx.copy.availability.hasAttributes
              ? `<div class="mt-5 flex flex-wrap gap-2">${ctx.copy.highlights
                  .map(
                    (attr) => `<span class="text-xs px-3 py-1" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:9999px">${escapeHtml(attr)}</span>`,
                  )
                  .join("")}</div>`
              : ""
          }
        </div>
        <div class="md:col-span-5 p-5" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
          <div class="text-[11px] uppercase tracking-[0.18em]" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.trustCardLabel)}</div>
          <div class="mt-3 divide-y text-sm" style="border-color:var(--ds-border)">
            ${ctx.copy.trustRows
              .map(
                (row) => `<div class="py-2.5 flex items-center justify-between gap-3" style="border-color:var(--ds-border)">
                  <span style="color:var(--ds-muted)">${escapeHtml(row.label)}</span>
                  <span class="font-semibold text-right" style="color:${row.highlight ? "var(--ds-accent)" : "var(--ds-ink)"}">${escapeHtml(row.value)}</span>
                </div>`,
              )
              .join("")}
          </div>
        </div>
      </div>
    </section>`;
}

function renderGallerySection(ctx: RenderContext): string {
  const photos = ctx.copy.photos;
  const body = ctx.copy.availability.hasPhotos
    ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-6">
        ${photos
          .slice(0, 6)
          .map(
            (src, idx) => `<figure class="overflow-hidden ${ctx.archetype.id === "gallery-wall" && idx % 2 === 1 ? "sm:translate-y-2" : ""}" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
              <div class="aspect-[4/3] overflow-hidden">
                <img src="${escapeHtml(src)}" alt="${ctx.safeName} photo ${idx + 1}" loading="lazy" class="w-full h-full object-cover transition duration-500 hover:scale-105" />
              </div>
              <figcaption class="px-3 py-2 text-[11px] truncate" style="color:var(--ds-muted)">${ctx.safeName} · ${ctx.safeCityShort}</figcaption>
            </figure>`,
          )
          .join("")}
      </div>`
    : `<div class="mt-6 grid md:grid-cols-12 gap-5 items-center p-6" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
        <div class="md:col-span-5 max-w-[300px] mx-auto w-full">${hairlineSvg(ctx.nicheKey)}</div>
        <div class="md:col-span-7 space-y-3">
          <div class="text-[11px] uppercase tracking-[0.18em]" style="color:var(--ds-accent)">${escapeHtml(ctx.recipe.label)} · ${ctx.safeCityShort}</div>
          <h3 class="text-xl font-medium">${ctx.safeName}</h3>
          <p class="text-sm leading-relaxed" style="color:var(--ds-muted)">Located at ${ctx.safeAddress}. Message us directly on WhatsApp or call to preview timings, availability, and directions before visiting.</p>
          <div class="pt-1">
            <a href="${escapeHtml(ctx.primaryHref)}" class="inline-flex text-xs font-semibold px-4 py-2 transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)} →</a>
          </div>
        </div>
      </div>`;

  return `
    <section id="sec-gallery" data-section="gallery" data-reveal style="border-top:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.recipe.label)}</div>
        <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-1.5">${escapeHtml(ctx.recipe.sectionTitles.gallery)}</h2>
        ${body}
      </div>
    </section>`;
}

function renderReviewsSection(ctx: RenderContext): string {
  if (!ctx.copy.availability.hasReviews) {
    const summaryText =
      ctx.copy.availability.hasRating && ctx.copy.availability.hasReviewsCount
        ? `Rated ${ctx.lead.rating!.toFixed(1)}★ across ${ctx.lead.reviewsCount} Google reviews in ${ctx.safeCityShort}.`
        : ctx.copy.availability.hasRating
          ? `Rated ${ctx.lead.rating!.toFixed(1)}★ on Google in ${ctx.safeCityShort}.`
          : `Verified local ${ctx.safeCategory.toLowerCase()} listing in ${ctx.safeCityShort}.`;
    return `
      <section id="sec-reviews" data-section="reviews" data-reveal style="border-top:1px solid var(--ds-border)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div class="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
            <div>
              <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.trustCardLabel)}</div>
              <h2 class="text-2xl font-medium tracking-tight mt-1">${escapeHtml(ctx.recipe.sectionTitles.reviews)}</h2>
              <p class="text-sm mt-2" style="color:var(--ds-muted)">${escapeHtml(summaryText)}</p>
            </div>
            <a href="${escapeHtml(ctx.copy.mapsHref)}" target="_blank" rel="noopener noreferrer" class="shrink-0 text-xs font-semibold px-4 py-2.5 transition hover:opacity-90" style="border:1px solid var(--ds-border);border-radius:${ctx.ctaRadius}">View on Google Maps ↗</a>
          </div>
        </div>
      </section>`;
  }

  const cardMarkup = (rev: (typeof ctx.copy.reviews)[number]) => `
    <article class="w-[290px] sm:w-[320px] shrink-0 p-5 flex flex-col justify-between" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
      <div>
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold" style="color:var(--ds-accent)">${"★".repeat(Math.max(1, Math.min(5, Math.round(rev.rating))))}</span>
          ${rev.date ? `<span style="color:var(--ds-muted)">${escapeHtml(rev.date)}</span>` : ""}
        </div>
        <p class="mt-3 text-sm leading-relaxed">“${escapeHtml(rev.text)}”</p>
      </div>
      <div class="mt-4 pt-3 text-xs font-medium" style="border-top:1px solid var(--ds-border);color:var(--ds-muted)">— ${escapeHtml(rev.author)}</div>
    </article>`;

  const primaryCards = ctx.copy.reviews.map(cardMarkup).join("");
  const duplicateCards = ctx.copy.reviews
    .map((rev) => cardMarkup(rev).replace("<article ", '<article aria-hidden="true" data-marquee-clone="true" '))
    .join("");

  return `
    <section id="sec-reviews" data-section="reviews" data-reveal style="border-top:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.copy.trustCardLabel)}</div>
          <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-1.5">${escapeHtml(ctx.recipe.sectionTitles.reviews)}</h2>
        </div>
        <span class="text-xs" style="color:var(--ds-muted)">${escapeHtml(ctx.copy.proofBadge)}</span>
      </div>
      <div class="review-marquee overflow-hidden pb-12 sm:pb-16 px-4 sm:px-6">
        <div class="review-marquee-track">
          ${primaryCards}
          ${duplicateCards}
        </div>
      </div>
    </section>`;
}

function renderFaqSection(ctx: RenderContext): string {
  return `
    <section id="sec-faq" data-section="faq" data-reveal style="border-top:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">FAQ</div>
        <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-1.5">${escapeHtml(ctx.recipe.sectionTitles.faq)}</h2>
        <div class="mt-6 space-y-3">
          ${ctx.recipe.faqs
            .map(
              (item, idx) => `<details class="faq-item p-4 sm:p-5" ${idx === 0 ? "open" : ""} style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
                <summary class="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-sm sm:text-base">
                  <span>${escapeHtml(item.q)}</span>
                  <span class="faq-chevron text-lg leading-none shrink-0 transition-transform duration-200" style="color:var(--ds-accent)">+</span>
                </summary>
                <p class="faq-answer mt-3 text-sm leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(item.a)}</p>
              </details>`,
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function renderLocationSection(ctx: RenderContext): string {
  const hoursMarkup = ctx.copy.availability.hasHours
    ? `<div class="mt-4 divide-y text-xs" style="border-color:var(--ds-border)">
        ${ctx.copy.hours
          .map((line) => {
            const idx = line.indexOf(":");
            if (idx > 0) {
              const day = line.slice(0, idx).trim();
              const span = line.slice(idx + 1).trim();
              return `<div class="py-2 flex justify-between gap-3" style="border-color:var(--ds-border)"><span style="color:var(--ds-muted)">${escapeHtml(day)}</span><span class="font-medium text-right">${escapeHtml(span)}</span></div>`;
            }
            return `<div class="py-2" style="border-color:var(--ds-border)">${escapeHtml(line)}</div>`;
          })
          .join("")}
      </div>`
    : `<p class="mt-3 text-xs leading-relaxed" style="color:var(--ds-muted)">Message on WhatsApp or call directly to confirm today's timings before visiting.</p>`;

  return `
    <section id="sec-location" data-section="location" data-reveal style="border-top:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">${escapeHtml(ctx.recipe.sectionTitles.location)}</div>
        <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-1.5">${ctx.safeAddress}</h2>
        <div class="mt-6 grid lg:grid-cols-12 gap-6 items-stretch">
          <div class="lg:col-span-8 overflow-hidden min-h-[260px]" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
            <iframe
              title="Google Map for ${ctx.safeName}"
              src="${escapeHtml(ctx.embedMapSrc)}"
              class="w-full h-64 sm:h-80 border-0 block"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          <div class="lg:col-span-4 p-5 flex flex-col justify-between" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
            <div>
              <div class="text-[11px] uppercase tracking-[0.18em]" style="color:var(--ds-muted)">Hours &amp; Directions</div>
              ${hoursMarkup}
            </div>
            <div class="mt-5 pt-4 space-y-2" style="border-top:1px solid var(--ds-border)">
              <a href="${escapeHtml(ctx.copy.mapsHref)}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">Open in Google Maps ↗</a>
              ${ctx.copy.telHref ? `<a href="${escapeHtml(ctx.copy.telHref)}" class="w-full inline-flex items-center justify-center px-4 py-2 text-xs font-medium transition hover:opacity-80" style="border:1px solid var(--ds-border);border-radius:${ctx.ctaRadius}">Call ${ctx.safePhone}</a>` : ""}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderSectionSlot(slot: SectionSlot, ctx: RenderContext): string {
  switch (slot) {
    case "proof":
      return renderProofSection(ctx);
    case "offerings":
      return renderOfferingsSection(ctx);
    case "story":
      return renderStorySection(ctx);
    case "gallery":
      return renderGallerySection(ctx);
    case "reviews":
      return renderReviewsSection(ctx);
    case "faq":
      return renderFaqSection(ctx);
    case "location":
      return renderLocationSection(ctx);
  }
}

function renderFooter(ctx: RenderContext): string {
  const kind: FooterKind = ctx.archetype.footerKind;
  const pageLinks = getNavPages(ctx);
  const badgeHtml = ctx.watermarked
    ? `<div class="max-w-5xl mx-auto px-4 sm:px-6 pb-5 pt-2 flex justify-center sm:justify-end">
        <a href="https://slingif.com" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium transition hover:opacity-85" style="background:var(--ds-bg);border:1px solid var(--ds-border);color:var(--ds-muted);border-radius:9999px">
          <span>Demo preview · Built with <strong style="color:var(--ds-ink)">Slingif</strong></span>
        </a>
      </div>`
    : "";

  if (kind === "columns") {
    return `
      <footer data-footer="columns" style="background:var(--ds-surface);border-top:1px solid var(--ds-border)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-3 gap-6 text-xs">
          <div>
            <div class="font-semibold text-sm" style="font-family:var(--ds-font-display)">${ctx.safeName}</div>
            <p class="mt-2 leading-relaxed" style="color:var(--ds-muted)">${ctx.safeAddress}</p>
          </div>
          <div class="space-y-1.5">
            <div class="uppercase tracking-[0.16em] text-[10px]" style="color:var(--ds-muted)">Pages</div>
            ${pageLinks
              .map(
                (pg) => `<a href="${pg.hash}" data-nav-page="${pg.id}" class="block hover:opacity-80" style="color:var(--ds-ink)">${escapeHtml(pg.label)}</a>`,
              )
              .join("")}
          </div>
          <div class="space-y-1.5">
            <div class="uppercase tracking-[0.16em] text-[10px]" style="color:var(--ds-muted)">Direct Desk</div>
            <a href="${escapeHtml(ctx.primaryHref)}" class="block font-semibold" style="color:var(--ds-accent)">${escapeHtml(ctx.primaryLabel)}</a>
            ${ctx.copy.telHref ? `<a href="${escapeHtml(ctx.copy.telHref)}" class="block" style="color:var(--ds-ink)">${ctx.safePhone}</a>` : ""}
            <a href="${escapeHtml(ctx.copy.mapsHref)}" target="_blank" rel="noopener noreferrer" class="block" style="color:var(--ds-muted)">Google Maps ↗</a>
          </div>
        </div>
        ${badgeHtml}
      </footer>`;
  }

  if (kind === "hairline") {
    return `
      <footer data-footer="hairline" style="background:var(--ds-bg);border-top:1px solid var(--ds-border)">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div class="flex flex-wrap items-baseline justify-between gap-4 pb-5" style="border-bottom:1px solid var(--ds-border)">
            <span class="text-xl font-semibold tracking-tight" style="font-family:var(--ds-font-display)">${ctx.safeName}</span>
            <nav class="flex flex-wrap gap-4 text-xs" style="color:var(--ds-muted)">
              ${pageLinks.map((pg) => `<a href="${pg.hash}" data-nav-page="${pg.id}" class="hover:opacity-80">${escapeHtml(pg.label)}</a>`).join("")}
            </nav>
          </div>
          <div class="pt-4 flex flex-wrap justify-between gap-3 text-xs" style="color:var(--ds-muted)">
            <span>${ctx.safeAddress}</span>
            <span>${ctx.safePhone ? `Phone: ${ctx.safePhone}` : escapeHtml(ctx.copy.proofBadge)}</span>
          </div>
        </div>
        ${badgeHtml}
      </footer>`;
  }

  // compact
  return `
    <footer data-footer="compact" style="background:var(--ds-surface);border-top:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-7 text-xs flex flex-wrap gap-4 justify-between items-center" style="color:var(--ds-muted)">
        <span>© ${ctx.safeName}</span>
        <nav class="flex flex-wrap gap-3.5">${pageLinks.map((pg) => `<a href="${pg.hash}" data-nav-page="${pg.id}" class="hover:opacity-80">${escapeHtml(pg.label)}</a>`).join("")}</nav>
        <span>${ctx.safeAddress}</span>
      </div>
      ${badgeHtml}
    </footer>`;
}

function renderMobileStickyBar(ctx: RenderContext): string {
  const firstAction = ctx.copy.whatsappHref
    ? `<a href="${escapeHtml(ctx.copy.whatsappHref)}" class="flex-1 text-center font-semibold py-2.5 px-3 text-xs transition" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.recipe.ctaPrimary)}</a>`
    : `<a href="${escapeHtml(ctx.primaryHref)}" class="flex-1 text-center font-semibold py-2.5 px-3 text-xs transition" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.primaryLabel)}</a>`;

  const secondAction = ctx.copy.telHref
    ? `<a href="${escapeHtml(ctx.copy.telHref)}" class="flex-1 text-center font-medium py-2.5 px-3 text-xs transition" style="border:1px solid var(--ds-border);background:var(--ds-bg);color:var(--ds-ink);border-radius:${ctx.ctaRadius}">${escapeHtml(ctx.recipe.ctaSecondary)}</a>`
    : `<a href="${escapeHtml(ctx.copy.mapsHref)}" target="_blank" rel="noopener noreferrer" class="flex-1 text-center font-medium py-2.5 px-3 text-xs transition" style="border:1px solid var(--ds-border);background:var(--ds-bg);color:var(--ds-ink);border-radius:${ctx.ctaRadius}">Directions</a>`;

  return `
    <div data-mobile-sticky="true" class="sm:hidden fixed inset-x-0 bottom-0 z-40 px-3 py-2.5 flex items-center gap-2 shadow-lg" style="background:var(--ds-surface);border-top:1px solid var(--ds-border);padding-bottom:calc(0.625rem + env(safe-area-inset-bottom, 0px))">
      ${firstAction}
      ${secondAction}
    </div>`;
}

function renderExploreStrip(ctx: RenderContext): string {
  const cards: Array<{ page: DemoPageId; title: string; desc: string; hash: string }> = [
    { page: "offerings", title: ctx.offeringsNavLabel, desc: ctx.recipe.offeringsTitle, hash: "#/services" },
    { page: "reviews", title: "Reviews", desc: ctx.copy.proofBadge, hash: "#/reviews" },
    { page: "about", title: "About", desc: ctx.copy.storyTitle, hash: "#/about" },
    { page: "contact", title: "Contact & Map", desc: ctx.copy.cityShort, hash: "#/contact" },
  ];
  return `
    <section class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${cards
          .map(
            (c) => `<a href="${c.hash}" data-nav-page="${c.page}" class="group block p-4 transition hover:-translate-y-0.5" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
              <div class="text-xs font-semibold flex items-center justify-between gap-2" style="color:var(--ds-ink)">
                <span>${escapeHtml(c.title)}</span>
                <span style="color:var(--ds-accent)">→</span>
              </div>
              <p class="mt-1 text-[11px] truncate" style="color:var(--ds-muted)">${escapeHtml(c.desc)}</p>
            </a>`,
          )
          .join("")}
      </div>
    </section>`;
}

function renderSubPageHeader(ctx: RenderContext, kicker: string, title: string, subtitle: string): string {
  return `
    <section style="background:var(--ds-surface);border-bottom:1px solid var(--ds-border)">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <a href="#/" data-nav-page="home" class="inline-flex items-center gap-1 text-xs font-medium hover:opacity-80" style="color:var(--ds-accent)">← Back to Home</a>
        <div class="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em]" style="color:var(--ds-muted)">${escapeHtml(kicker)}</div>
        <h1 class="mt-1 text-3xl sm:text-4xl font-semibold tracking-[-0.02em]">${escapeHtml(title)}</h1>
        <p class="mt-2 text-sm sm:text-base max-w-2xl leading-relaxed" style="color:var(--ds-muted)">${escapeHtml(subtitle)}</p>
      </div>
    </section>`;
}

export function renderDemoSiteHtml(
  lead: LeadContentLike,
  style: DesignStyle,
  archetype: LayoutArchetype,
  opts?: RenderDemoOptions,
): string {
  const ctx = buildContext(lead, style, archetype, opts);
  const t = style.tokens;
  const displayFont = style.fonts[0] ?? "Plus Jakarta Sans";
  const bodyFont = style.fonts[1] ?? style.fonts[0] ?? "Inter";
  const displayFallback = isSerifFont(displayFont) ? "Georgia, 'Times New Roman', serif" : "ui-sans-serif, system-ui, sans-serif";
  const bodyFallback = isSerifFont(bodyFont) ? "Georgia, serif" : "ui-sans-serif, system-ui, sans-serif";
  const fontsUrl = googleFontsHref([displayFont, bodyFont]);

  const homeSections = archetype.sectionOrder.slice(0, 3).map((slot) => renderSectionSlot(slot, ctx)).join("\n");
  const pagesHtml = `
  <div data-page="home" class="demo-page is-active">
    ${renderHero(ctx)}
    ${renderExploreStrip(ctx)}
    ${homeSections}
  </div>
  <div data-page="offerings" class="demo-page hidden">
    ${renderSubPageHeader(ctx, ctx.recipe.label, ctx.recipe.offeringsTitle, ctx.recipe.offeringsSubtitle)}
    ${renderOfferingsSection(ctx)}
    ${renderLocationSection(ctx)}
  </div>
  <div data-page="reviews" class="demo-page hidden">
    ${renderSubPageHeader(ctx, "Customer Feedback", ctx.recipe.sectionTitles.reviews, ctx.copy.proofBadge)}
    ${renderProofSection(ctx)}
    ${renderReviewsSection(ctx)}
  </div>
  <div data-page="about" class="demo-page hidden">
    ${renderSubPageHeader(ctx, ctx.copy.cityShort, ctx.copy.storyTitle, ctx.copy.heroSubheadline)}
    ${renderStorySection(ctx)}
    ${renderGallerySection(ctx)}
  </div>
  <div data-page="contact" class="demo-page hidden">
    ${renderSubPageHeader(ctx, "Visit & Enquiries", ctx.recipe.sectionTitles.location, ctx.lead.address || ctx.copy.cityShort)}
    ${renderLocationSection(ctx)}
    ${renderFaqSection(ctx)}
  </div>`;

  const floatingDesktopCta = ctx.copy.whatsappHref
    ? `<a href="${escapeHtml(ctx.copy.whatsappHref)}" aria-label="${escapeHtml(ctx.recipe.ctaPrimary)}" class="hidden sm:flex fixed bottom-6 right-6 z-40 w-14 h-14 items-center justify-center text-xs font-bold shadow-lg transition hover:scale-105" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:9999px">WA</a>`
    : ctx.copy.telHref
      ? `<a href="${escapeHtml(ctx.copy.telHref)}" aria-label="${escapeHtml(ctx.recipe.ctaSecondary)}" class="hidden sm:flex fixed bottom-6 right-6 z-40 w-14 h-14 items-center justify-center text-xs font-bold shadow-lg transition hover:scale-105" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:9999px">Call</a>`
      : "";

  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ctx.safeName} | ${ctx.safeCategory} in ${ctx.safeCity}</title>
${fontsUrl ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="${fontsUrl}">` : ""}
<script src="https://cdn.tailwindcss.com"></script>
<style>
:root {
  --ds-bg: ${t.bg};
  --ds-surface: ${t.surface};
  --ds-ink: ${t.ink};
  --ds-muted: ${t.muted};
  --ds-accent: ${t.accent};
  --ds-on-accent: ${t.onAccent};
  --ds-border: ${t.border};
  --ds-radius: ${style.radius};
  --ds-font-display: '${displayFont}', ${displayFallback};
  --ds-font-body: '${bodyFont}', ${bodyFallback};
}
html { scroll-behavior: smooth; }
body {
  background: var(--ds-bg);
  color: var(--ds-ink);
  font-family: var(--ds-font-body);
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 { font-family: var(--ds-font-display); }
@media (max-width: 639px) {
  body { padding-bottom: 72px; }
}
.sr-ready [data-reveal] {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}
.sr-ready [data-reveal].is-visible {
  opacity: 1;
  transform: none;
}
@keyframes heroSlowZoom {
  0% { transform: scale(1); }
  100% { transform: scale(1.045); }
}
.hero-media-zoom {
  animation: heroSlowZoom 16s ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes tabFade {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.tab-panel.is-active {
  animation: tabFade 0.25s ease-out both;
}
.faq-item[open] .faq-chevron {
  transform: rotate(45deg);
}
.faq-item[open] .faq-answer {
  animation: tabFade 0.2s ease-out both;
}
summary::-webkit-details-marker { display: none; }
@keyframes marqueeScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.review-marquee-track {
  display: flex;
  gap: 1rem;
  width: max-content;
  animation: marqueeScroll 32s linear infinite;
}
.review-marquee:hover .review-marquee-track {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .sr-ready [data-reveal] { opacity: 1 !important; transform: none !important; transition: none !important; }
  .hero-media-zoom { animation: none !important; transform: none !important; }
  .tab-panel.is-active, .faq-item[open] .faq-answer { animation: none !important; }
  .review-marquee-track {
    animation: none !important;
    width: 100% !important;
    display: grid !important;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  }
  [data-marquee-clone="true"] { display: none !important; }
}
</style>
</head>
<body data-archetype="${escapeHtml(archetype.id)}" data-hero="${escapeHtml(archetype.heroKind)}" data-nav="${escapeHtml(archetype.navKind)}" data-footer="${escapeHtml(archetype.footerKind)}" data-niche="${escapeHtml(ctx.nicheKey)}">
${renderNav(ctx)}
<main id="main-sections">
${pagesHtml}
</main>
${floatingDesktopCta}
${renderMobileStickyBar(ctx)}
${renderFooter(ctx)}
<script>
(function(){
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function activateTab(idx) {
    var btns = document.querySelectorAll('[data-tab]');
    var panels = document.querySelectorAll('[data-panel]');
    btns.forEach(function(b) {
      var active = b.getAttribute('data-tab') === String(idx);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.style.background = active ? 'var(--ds-accent)' : 'var(--ds-surface)';
      b.style.color = active ? 'var(--ds-on-accent)' : 'var(--ds-ink)';
      b.style.borderColor = active ? 'var(--ds-accent)' : 'var(--ds-border)';
    });
    panels.forEach(function(p) {
      var active = p.getAttribute('data-panel') === String(idx);
      if (active) { p.classList.remove('hidden'); p.classList.add('is-active'); }
      else { p.classList.add('hidden'); p.classList.remove('is-active'); }
    });
  }
  function activatePage(pageId, updateHash) {
    var allowed = { home: true, offerings: true, reviews: true, about: true, contact: true };
    var target = allowed[pageId] ? pageId : 'home';
    document.querySelectorAll('.demo-page').forEach(function(pg) {
      var match = pg.getAttribute('data-page') === target;
      if (match) {
        pg.classList.remove('hidden');
        pg.classList.add('is-active');
        pg.querySelectorAll('[data-reveal]').forEach(function(el) { el.classList.add('is-visible'); });
        pg.querySelectorAll('[data-count-to]').forEach(animateCounter);
      } else {
        pg.classList.add('hidden');
        pg.classList.remove('is-active');
      }
    });
    document.querySelectorAll('.demo-nav-link').forEach(function(link) {
      var active = link.getAttribute('data-nav-page') === target;
      link.setAttribute('aria-current', active ? 'page' : 'false');
      if (link.closest('nav[aria-label="Demo pages"]')) {
        link.style.background = active ? 'var(--ds-accent)' : 'transparent';
        link.style.color = active ? 'var(--ds-on-accent)' : 'var(--ds-muted)';
      } else {
        link.style.background = active ? 'color-mix(in srgb, var(--ds-accent) 12%, transparent)' : 'transparent';
        link.style.color = active ? 'var(--ds-accent)' : 'var(--ds-muted)';
      }
    });
    if (updateHash) {
      var hashMap = { home: '#/', offerings: '#/services', reviews: '#/reviews', about: '#/about', contact: '#/contact' };
      try { if (location.hash !== hashMap[target]) history.replaceState(null, '', hashMap[target]); } catch (e) {}
    }
    try { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }
  function pageFromHash() {
    var h = (location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (h === 'services' || h === 'menu' || h === 'offerings') return 'offerings';
    if (h === 'reviews') return 'reviews';
    if (h === 'about') return 'about';
    if (h === 'contact') return 'contact';
    return 'home';
  }
  document.querySelectorAll('[data-nav-page]').forEach(function(link) {
    link.addEventListener('click', function(ev) {
      ev.preventDefault();
      activatePage(link.getAttribute('data-nav-page'), true);
    });
  });
  window.addEventListener('hashchange', function() { activatePage(pageFromHash(), false); });
  if (location.hash) activatePage(pageFromHash(), false);

  document.querySelectorAll('[data-tab]').forEach(function(btn) {
    btn.addEventListener('click', function() { activateTab(btn.getAttribute('data-tab')); });
  });
  document.querySelectorAll('[data-jump-tab]').forEach(function(link) {
    link.addEventListener('click', function(ev) {
      ev.preventDefault();
      activatePage('offerings', true);
      activateTab(link.getAttribute('data-jump-tab'));
    });
  });

  function animateCounter(el) {
    if (el.getAttribute('data-counted') === '1') return;
    el.setAttribute('data-counted', '1');
    var target = parseFloat(el.getAttribute('data-count-to') || '0');
    if (!isFinite(target) || target <= 0 || reduced) return;
    var decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
    var suffix = el.getAttribute('data-count-suffix') || '';
    var start = performance.now();
    var dur = 620;
    function step(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      var val = target * (0.45 + 0.55 * eased);
      el.textContent = (decimals > 0 ? val.toFixed(decimals) : String(Math.round(val))) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = (decimals > 0 ? target.toFixed(decimals) : String(target)) + suffix;
    }
    requestAnimationFrame(step);
  }

  var reveals = document.querySelectorAll('[data-reveal]');
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('sr-ready');
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach(function(el) { io.observe(el); });
    setTimeout(function() {
      reveals.forEach(function(el) { el.classList.add('is-visible'); });
    }, 1200);
  } else {
    reveals.forEach(function(el) { el.classList.add('is-visible'); });
  }
})();
</script>
</body>
</html>`;
}

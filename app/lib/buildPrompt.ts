import { getDefaultStyleForLead, type DesignStyle } from "./designStyles";
import type { RankedLead } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SINGLE_WEIGHT_FONTS = new Set(["DM Serif Display"]);

function googleFontsHref(fonts: string[]): string {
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
  return /serif|garamond|fraunces|playfair|newsreader/i.test(font);
}

function servicesForNiche(niche: string): string[] {
  const q = niche.toLowerCase();
  if (q.includes("dent")) {
    return ["Preventive Checkup", "Painless Root Canal", "Teeth Whitening", "Dental Implants", "Aligners & Braces", "Kids Dentistry"];
  }
  if (q.includes("salon") || q.includes("hair") || q.includes("beauty")) {
    return ["Haircut & Styling", "Keratin & Smoothening", "Bridal Makeup", "Skin & Facials", "Hair Colouring", "Manicure & Pedicure"];
  }
  if (q.includes("spa") || q.includes("wellness")) {
    return ["Deep Tissue Therapy", "Ayurvedic Abhyanga", "Aromatherapy", "Facial Rituals", "Foot Reflexology", "Couple Packages"];
  }
  if (q.includes("gym") || q.includes("fitness")) {
    return ["Strength Training", "Personal Coaching", "HIIT & Conditioning", "Mobility & Core", "Nutrition Guidance", "Group Sessions"];
  }
  if (q.includes("restaurant") || q.includes("dining") || q.includes("kitchen")) {
    return ["Signature Mains", "Chef's Specials", "Family Platters", "Fresh Breads & Sides", "House Desserts", "Group Reservations"];
  }
  if (q.includes("cafe") || q.includes("coffee")) {
    return ["Single-Origin Espresso", "Cold Brews", "Artisan Bakery", "All-Day Breakfast", "Artisanal Teas", "Work-Friendly Seating"];
  }
  if (q.includes("law") || q.includes("advocate") || q.includes("legal")) {
    return ["Legal Consultation", "Contract Drafting", "Property & RERA", "Civil Litigation", "Corporate Advisory", "Compliance Review"];
  }
  if (q.includes("coach") || q.includes("academy") || q.includes("tuition")) {
    return ["Concept Batches", "1-on-1 Mentorship", "Weekly Mock Tests", "Doubt Clearing", "Study Material", "Parent Progress Reviews"];
  }
  if (q.includes("clinic") || q.includes("doctor") || q.includes("medical")) {
    return ["General Consultation", "Preventive Screening", "Chronic Care", "Lab & Diagnostics", "Follow-Up Visits", "Tele-Consultation"];
  }
  return ["Core Consultation", "Signature Service", "Express Booking", "Custom Packages", "Preventive Care", "Follow-Up Support"];
}

export function buildPrompt(l: RankedLead, platform: string, style?: DesignStyle): string {
  const activeStyle = style ?? getDefaultStyleForLead(l.id, l.category);
  const displayFont = activeStyle.fonts[0] ?? "Plus Jakarta Sans";
  const bodyFont = activeStyle.fonts[1] ?? activeStyle.fonts[0] ?? "Inter";

  const name = l.name;
  const niche = l.category;
  const phone = l.phone ?? "+91 XXXXX XXXXX";
  const whatsapp = l.whatsapp ?? phone;
  const addr = l.address;
  const rating = l.rating ?? 4.5;
  const reviews = l.reviewsCount ?? 0;
  const gap = l.audit.biggestGap;

  return `You are building a high-converting local-business website for an Indian ${niche}.

# BUSINESS
Name: ${name}
Category: ${niche}
Address: ${addr}
Phone: ${phone}
WhatsApp: ${whatsapp}
Google rating: ${rating}★ (${reviews} reviews)
Biggest current gap: ${gap}

# DESIGN
- Mobile-first (90% of Indian traffic is mobile). Hero CTA visible above fold on 375px width.
- Large H1 (48-64px desktop, 32px mobile). Generous whitespace and clear visual hierarchy.
- Trust signals everywhere: ratings, reviews, "years in practice", credentials.
- Floating WhatsApp button (bottom-right) on every page. Click → wa.me/${whatsapp.replace(/\D/g, "")}
- Click-to-call phone in header. tel:${phone.replace(/\s/g, "")}

# DESIGN SYSTEM — ${activeStyle.name} (${activeStyle.mode} mode)
- Palette: ${activeStyle.palette.join(", ")} (bg ${activeStyle.tokens.bg}, surface ${activeStyle.tokens.surface}, ink ${activeStyle.tokens.ink}, muted ${activeStyle.tokens.muted}, accent ${activeStyle.tokens.accent}, border ${activeStyle.tokens.border})
- Typography: Display "${displayFont}", Body "${bodyFont}" · Radius: ${activeStyle.radius}
- Direction: ${activeStyle.brief}
- Use this design system for visual style only. Do not copy any brand name, logo, or copy. Business name and content come only from lead data.

# SECTIONS (in order)
1. Hero: Business name + 1-line promise + "Book on WhatsApp" CTA + rating badge
2. Trust strip: "${rating}★ on Google · ${reviews}+ reviews · ${l.yearsInBusiness ?? 8}+ years in ${l.city.split(",")[0]}"
3. Services grid: 6 cards with icons — pick the 6 most-searched services for a ${niche} in India
4. About + owner bio: 2-col, photo placeholder + credentials + years
5. Gallery/portfolio placeholder (3x2 grid, "Coming soon" overlay)
6. Reviews carousel: pull 6 review snippets (use Lorem placeholder, mark for replacement)
7. FAQ accordion: 5 questions a first-time ${niche} customer in India actually asks (pricing, timings, first visit, payments)
8. Location: Google Maps embed of ${addr} + business hours table + directions CTA
9. Footer: WhatsApp + Phone + Address + Hours + social icons (Instagram, Google)

# SEO & TECHNICAL
- HTML lang="en-IN"
- Meta: "${name} | ${niche} in ${l.city} | Book on WhatsApp"
- LocalBusiness schema markup (pick the closest @type for a ${niche}) in JSON-LD: name, address, geo, telephone, openingHours, aggregateRating
- All images <img loading="lazy" alt="...">
- Lighthouse mobile 90+: minify, no blocking JS, preload hero image
- HTTPS, semantic HTML, accessible color contrast

# COPY TONE
Warm, calm, confident. Hindi/Hinglish allowed for trust phrases ("zaroorat padne pe call kariye"). Avoid jargon. Address common customer hesitations (cost, quality, trust) directly.

# CTA HIERARCHY
Primary: WhatsApp book. Secondary: Call. Tertiary: Google Maps directions.

${
  platform === "lovable" || platform === "bolt"
    ? `OUTPUT: Single React + Tailwind page. No backend. Use placeholder images from unsplash.com (search: ${niche.toLowerCase()}, indian local business).`
    : platform === "claude-code"
      ? "OUTPUT: Next.js 15 app with app router, Tailwind, shadcn. Single landing page route. Include Suspense boundaries."
      : "OUTPUT: Static HTML + Tailwind CDN. Single index.html, self-contained."
}

Generate now. Then list 3 sentences I can use to show the owner why this beats their current ${l.audit.hasWebsite ? "outdated site" : "Google listing only"}.`;
}

export function demoSiteHtml(l: RankedLead, style?: DesignStyle): string {
  const activeStyle = style ?? getDefaultStyleForLead(l.id, l.category);
  const t = activeStyle.tokens;
  const displayFont = activeStyle.fonts[0] ?? "Plus Jakarta Sans";
  const bodyFont = activeStyle.fonts[1] ?? activeStyle.fonts[0] ?? "Inter";
  const displayFallback = isSerifFont(displayFont) ? "Georgia, 'Times New Roman', serif" : "ui-sans-serif, system-ui, sans-serif";
  const bodyFallback = isSerifFont(bodyFont) ? "Georgia, serif" : "ui-sans-serif, system-ui, sans-serif";
  const fontsUrl = googleFontsHref([displayFont, bodyFont]);

  const tags = activeStyle.moodTags.map((m) => m.toLowerCase());
  const isBold = tags.some((m) => ["bold", "athletic", "high-contrast", "energetic"].includes(m));
  const isEditorial = tags.some((m) => ["editorial", "classic", "authoritative", "artisan", "botanical"].includes(m));
  const isDark = activeStyle.mode === "dark";

  const wa = (l.whatsapp ?? l.phone ?? "919999999999").replace(/\D/g, "");
  const telHref = (l.phone ?? "").replace(/\s/g, "");
  const cityShort = escapeHtml(l.city.split(",")[0] ?? l.city);
  const safeName = escapeHtml(l.name);
  const safeCategory = escapeHtml(l.category);
  const safeCity = escapeHtml(l.city);
  const safeAddress = escapeHtml(l.address);
  const safePhone = escapeHtml(l.phone ?? "");
  const rating = l.rating ?? 4.7;
  const reviews = l.reviewsCount ?? 120;
  const years = l.yearsInBusiness ?? 8;
  const services = servicesForNiche(l.category);

  const heroAmbient = isDark
    ? "background-image: radial-gradient(circle at 82% 18%, color-mix(in srgb, var(--ds-accent) 16%, transparent), transparent 48%);"
    : isEditorial
      ? "background-image: linear-gradient(180deg, color-mix(in srgb, var(--ds-accent) 4%, transparent) 0%, transparent 55%);"
      : "";

  const ctaRadius = isBold ? "var(--ds-radius)" : isEditorial ? "9999px" : "var(--ds-radius)";

  const heroLayout = isBold
    ? `
    <section style="${heroAmbient}">
      <div class="max-w-5xl mx-auto px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7">
          <div class="inline-flex items-center gap-2 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]" style="background:color-mix(in srgb, var(--ds-accent) 16%, transparent);color:var(--ds-accent);border:1px solid color-mix(in srgb, var(--ds-accent) 35%, transparent);border-radius:var(--ds-radius)">
            <span>${safeCategory}</span><span>·</span><span>${cityShort}</span>
          </div>
          <h1 class="text-4xl sm:text-6xl font-bold mt-5 leading-[1.02] tracking-[-0.03em]" style="font-family:var(--ds-font-display)">
            Built for ${cityShort}.<br/>Trusted by <span style="color:var(--ds-accent)">${reviews}+ locals.</span>
          </h1>
          <p class="mt-5 text-base sm:text-lg max-w-xl leading-relaxed" style="color:var(--ds-muted)">
            ${rating}★ Google rating · ${years}+ years in ${cityShort}. Book your slot directly on WhatsApp in under 60 seconds.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a href="https://wa.me/${wa}" class="font-semibold px-7 py-3.5 text-sm tracking-wide transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctaRadius}">Book on WhatsApp →</a>
            <a href="tel:${telHref}" class="px-7 py-3.5 text-sm font-medium tracking-wide transition hover:opacity-80" style="border:1px solid var(--ds-border);color:var(--ds-ink);background:var(--ds-surface);border-radius:${ctaRadius}">Call ${safePhone || "now"}</a>
          </div>
        </div>
        <div class="lg:col-span-5 p-6 sm:p-7" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius);border-top:3px solid var(--ds-accent)">
          <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-muted)">Verified Local Record</div>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <div class="p-3.5" style="background:var(--ds-bg);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
              <div class="text-2xl font-bold" style="font-family:var(--ds-font-display)">${rating}★</div>
              <div class="text-xs mt-1" style="color:var(--ds-muted)">Google Rating</div>
            </div>
            <div class="p-3.5" style="background:var(--ds-bg);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
              <div class="text-2xl font-bold" style="font-family:var(--ds-font-display)">${reviews}+</div>
              <div class="text-xs mt-1" style="color:var(--ds-muted)">Reviews</div>
            </div>
          </div>
          <div class="mt-4 pt-4 text-xs leading-relaxed" style="border-top:1px solid var(--ds-border);color:var(--ds-muted)">
            Instant WhatsApp confirmation · Transparent pricing · ${safeAddress}
          </div>
        </div>
      </div>
    </section>`
    : isEditorial
      ? `
    <section style="${heroAmbient}">
      <div class="max-w-5xl mx-auto px-6 py-20 sm:py-28">
        <div class="text-[11px] uppercase tracking-[0.22em]" style="color:var(--ds-muted)">${safeCategory} · ${safeCity}</div>
        <h1 class="text-4xl sm:text-6xl font-medium mt-4 leading-[1.06] tracking-[-0.02em] max-w-3xl" style="font-family:var(--ds-font-display)">
          A name ${cityShort} has trusted for years.<br/>
          <span class="italic" style="color:var(--ds-accent)">Now effortless to book.</span>
        </h1>
        <p class="mt-6 text-lg max-w-xl leading-relaxed" style="color:var(--ds-muted)">
          Rated ${rating}★ across ${reviews} Google reviews. Message us on WhatsApp to reserve a time — warm care, zero waiting.
        </p>
        <div class="mt-9 flex flex-wrap gap-3">
          <a href="https://wa.me/${wa}" class="font-medium px-7 py-3.5 text-sm tracking-wide transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctaRadius}">Book on WhatsApp →</a>
          <a href="tel:${telHref}" class="px-7 py-3.5 text-sm font-medium tracking-wide transition hover:opacity-80" style="border:1px solid var(--ds-border);color:var(--ds-ink);background:var(--ds-surface);border-radius:${ctaRadius}">Call us</a>
        </div>
      </div>
    </section>`
      : `
    <section style="${heroAmbient}">
      <div class="max-w-5xl mx-auto px-6 py-16 sm:py-24 grid md:grid-cols-12 gap-8 items-center">
        <div class="md:col-span-7">
          <div class="inline-flex items-center gap-2 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em]" style="background:var(--ds-surface);border:1px solid var(--ds-border);color:var(--ds-muted);border-radius:9999px">
            <span class="inline-block w-2 h-2 rounded-full" style="background:var(--ds-accent)"></span>
            <span>${safeCategory} · ${safeCity}</span>
          </div>
          <h1 class="text-4xl sm:text-5xl font-semibold mt-5 leading-[1.08] tracking-[-0.02em]" style="font-family:var(--ds-font-display)">
            Trusted ${safeCategory.toLowerCase()} care in ${cityShort}, ready on WhatsApp.
          </h1>
          <p class="mt-5 text-base sm:text-lg max-w-xl leading-relaxed" style="color:var(--ds-muted)">
            ${rating}★ on Google (${reviews}+ reviews) · ${years}+ years serving ${cityShort}. Check timings, ask questions, and confirm your visit in one tap.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a href="https://wa.me/${wa}" class="font-medium px-6 py-3.5 text-sm transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctaRadius}">Book on WhatsApp →</a>
            <a href="tel:${telHref}" class="px-6 py-3.5 text-sm font-medium transition hover:opacity-80" style="border:1px solid var(--ds-border);color:var(--ds-ink);background:var(--ds-surface);border-radius:${ctaRadius}">Call ${safePhone || "clinic"}</a>
          </div>
        </div>
        <div class="md:col-span-5 p-6" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium uppercase tracking-[0.16em]" style="color:var(--ds-muted)">Patient &amp; Client Trust</span>
            <span class="text-xs font-semibold px-2.5 py-0.5" style="background:color-mix(in srgb, var(--ds-accent) 14%, transparent);color:var(--ds-accent);border-radius:9999px">${rating}★ Verified</span>
          </div>
          <div class="mt-5 space-y-3 text-sm">
            <div class="flex justify-between py-2" style="border-bottom:1px solid var(--ds-border)">
              <span style="color:var(--ds-muted)">Experience</span>
              <span class="font-semibold">${years}+ years in ${cityShort}</span>
            </div>
            <div class="flex justify-between py-2" style="border-bottom:1px solid var(--ds-border)">
              <span style="color:var(--ds-muted)">Reviews</span>
              <span class="font-semibold">${reviews}+ on Google</span>
            </div>
            <div class="flex justify-between py-2">
              <span style="color:var(--ds-muted)">Booking</span>
              <span class="font-semibold" style="color:var(--ds-accent)">Instant WhatsApp</span>
            </div>
          </div>
        </div>
      </div>
    </section>`;

  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeName}</title>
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
  --ds-radius: ${activeStyle.radius};
  --ds-font-display: '${displayFont}', ${displayFallback};
  --ds-font-body: '${bodyFont}', ${bodyFallback};
}
body {
  background: var(--ds-bg);
  color: var(--ds-ink);
  font-family: var(--ds-font-body);
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 {
  font-family: var(--ds-font-display);
}
</style>
</head>
<body>
<header style="background:var(--ds-surface);border-bottom:1px solid var(--ds-border)">
  <div class="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
    <div class="flex items-center gap-2.5 min-w-0">
      <span class="inline-block w-2.5 h-2.5 shrink-0" style="background:var(--ds-accent);border-radius:${isBold ? "2px" : "9999px"}"></span>
      <span class="font-semibold tracking-tight truncate">${safeName}</span>
    </div>
    <div class="flex items-center gap-3 shrink-0">
      ${safePhone ? `<a href="tel:${telHref}" class="text-sm font-medium hover:opacity-75 transition" style="color:var(--ds-muted)">${safePhone}</a>` : ""}
      <a href="https://wa.me/${wa}" class="hidden sm:inline-flex text-xs font-semibold px-3.5 py-2 transition hover:opacity-90" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:${ctaRadius}">WhatsApp</a>
    </div>
  </div>
</header>

${heroLayout}

<section style="background:var(--ds-surface);border-top:1px solid var(--ds-border);border-bottom:1px solid var(--ds-border)">
  <div class="max-w-5xl mx-auto px-6 py-12 grid sm:grid-cols-3 gap-8 text-center">
    <div>
      <div class="text-3xl sm:text-4xl font-semibold tracking-tight" style="font-family:var(--ds-font-display);color:var(--ds-ink)">${reviews}+</div>
      <div class="text-[11px] uppercase tracking-[0.2em] mt-2" style="color:var(--ds-muted)">Happy customers</div>
    </div>
    <div>
      <div class="text-3xl sm:text-4xl font-semibold tracking-tight" style="font-family:var(--ds-font-display);color:var(--ds-accent)">${rating}★</div>
      <div class="text-[11px] uppercase tracking-[0.2em] mt-2" style="color:var(--ds-muted)">Google rating</div>
    </div>
    <div>
      <div class="text-3xl sm:text-4xl font-semibold tracking-tight" style="font-family:var(--ds-font-display);color:var(--ds-ink)">${years}+</div>
      <div class="text-[11px] uppercase tracking-[0.2em] mt-2" style="color:var(--ds-muted)">Years in ${cityShort}</div>
    </div>
  </div>
</section>

<section class="max-w-5xl mx-auto px-6 py-16">
  <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-accent)">Services</div>
  <h2 class="text-3xl font-medium tracking-tight mt-2" style="font-family:var(--ds-font-display)">What we do well.</h2>
  <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
    ${services
      .map(
        (svc, i) => `<div class="p-6 transition" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius)">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-semibold uppercase tracking-[0.16em]" style="color:var(--ds-accent)">0${i + 1}</span>
        <span class="w-1.5 h-1.5 rounded-full" style="background:var(--ds-accent)"></span>
      </div>
      <div class="font-semibold tracking-tight mt-3 text-base">${escapeHtml(svc)}</div>
      <div class="text-xs mt-1.5 leading-relaxed" style="color:var(--ds-muted)">Clear pricing · Experienced team · Easy WhatsApp booking</div>
    </div>`,
      )
      .join("")}
  </div>
</section>

<section class="max-w-5xl mx-auto px-6 py-16" style="border-top:1px solid var(--ds-border)">
  <div class="text-[11px] uppercase tracking-[0.2em]" style="color:var(--ds-muted)">Visit us</div>
  <h2 class="text-2xl sm:text-3xl font-medium tracking-tight mt-2" style="font-family:var(--ds-font-display)">${safeAddress}</h2>
  <div class="mt-6 h-56 flex items-center justify-center text-sm" style="background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:var(--ds-radius);color:var(--ds-muted)">
    [Google Maps embed · ${safeCity}]
  </div>
</section>

<a href="https://wa.me/${wa}" aria-label="Book on WhatsApp" class="fixed bottom-6 right-6 w-14 h-14 flex items-center justify-center text-sm font-bold shadow-lg transition hover:scale-105" style="background:var(--ds-accent);color:var(--ds-on-accent);border-radius:9999px">WA</a>

<footer style="background:var(--ds-surface);border-top:1px solid var(--ds-border)">
  <div class="max-w-5xl mx-auto px-6 py-8 text-xs flex flex-wrap gap-4 justify-between" style="color:var(--ds-muted)">
    <span>© ${safeName}</span>
    <span>${safeAddress}</span>
  </div>
</footer>
</body>
</html>`;
}

# Roast & Reserve — Style Brief

## Aesthetic & Niche Fit
Best suited for **Cafe, Restaurant** local businesses seeking a warm, coffee, emerald, classic light-mode presence. This system' design system is a **warm, confident retail flagship** wearing the green of their storefront apron across every surface. The canvas alternates between a neutral-warm cream (`#f2f0eb`) and a ceramic off-white (`#edebe9`) — colors that reference actual store materials: the paper napkins, the café walls, the wood finishes — while the signature **this system Green** (`#006241`) anchors the brand moment on hero bands, CTAs, and the Rewards experience.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F2F0EB`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#666563`
- **Primary Accent (`accent`):** `#006241` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#CECCC8`
- **Full 5-Swatch Palette:** `#F2F0EB`, `#FFFFFF`, `#006241`, `#666563`, `#000000`

**Source pages analyzed:** homepage, rewards, gift cards, product detail (Pink Energy Drink), product nutrition (Cold Brew). - **this system Green** (`#006241`): The historic brand green. Used on h1 headings, primary section headers on the Rewards page, and as the main brand signal wherever a single dominant color is needed.

## Typography Pairing
- **Display / Headings:** `Plus Jakarta Sans` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Playfair Display` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

- **Primary:** `Plus Jakarta Sans, "Inter", Helvetica, Inter, sans-serif` — this system' proprietary corporate typeface, used across nearly every surface - **Loading Fallback:** `"Inter", Helvetica, Inter, sans-serif` — what users see before Plus Jakarta Sans loads - **Rewards Serif:** `"Playfair Display", "Iowan Old Style", Lora, serif`.

## Radius, Shadows & Visual Language
- **Corner Radius:** `12px` standard across cards and media frames; pill or `12px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

This system' design system is a **warm, confident retail flagship** wearing the green of their storefront apron across every surface. The canvas alternates between a neutral-warm cream (`#f2f0eb`) and a ceramic off-white (`#edebe9`) — colors that reference actual store materials: the paper napkins, the café walls, the.

## Layout Rhythm & Components
- **Layout Rhythm:** Rem-based semantic scale (anchored `1rem = 10px`): **Gutter tokens:** - `--outerGutter: 1.6rem` (16px, default / mobile) - `--outerGutterMedium: 2.4rem` (24px, tablet) - `--outerGutterLarge: 4.0rem` (40px, desktop) **Universal rhythm constant:** `1.6rem` (16px) appears across every page as the default outer gutter, card padding baseline, and text size 3 body — the system's most frequent spacing unit.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #CECCC8` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#006241` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `12px` radius. Secondary actions use a crisp `1px solid #CECCC8` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `12px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Use Neutral Warm (`#f2f0eb`) or Ceramic (`#edebe9`) as page canvas instead of pure white — the warm cream is the signature
- Map the green tiers to their intended surface role — this system Green for headings, Green Accent for CTAs, House Green for deep bands, Uplift for decorative
- Keep tracking tight at `-0.01em` / `-0.16px` on Plus Jakarta Sans across the whole system
- Use 50px full-pill radius on every button without exception

**Don't:**
- Don't use pure white as the page canvas — the warm cream temperature is load-bearing
- Don't pick "one brand green" — the four-green system is intentional; using only `#006241` everywhere flattens the brand
- Don't use Gold as a general-purpose accent — it's a Rewards signal only
- Don't square the corners on buttons — the 50px pill is universal

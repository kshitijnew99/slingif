# Split Bistro — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Cafe, Salon** local businesses seeking a bistro, split, warm, gallery light-mode presence. This system presents a disciplined split-view portfolio system designed to showcase food photography with editorial restraint. The layout divides the viewport into two distinct zones: a full-bleed image panel that dominates the left portion of the screen, and a minimal white content panel that anchors the right. This architectural approach treats photography as the primary content while maintaining a clean, navigable interface for project information and wayfinding.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFFFF`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#6B6B6B`
- **Primary Accent (`accent`):** `#111111` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D9D9D9`
- **Full 5-Swatch Palette:** `#FFFFFF`, `#111111`, `#6B6B6B`, `#000000`, `#4C4848`

The color system operates in a strict light mode with no dark-mode inversion. The near-black ink provides maximum legibility against the white canvas, while the warm charcoal of ink-secondary offers subtle hierarchy for supporting information. The dark surface color serves as a photographic ground that absorbs light and makes food imagery appear to float forward.

## Typography Pairing
- **Display / Headings:** `Bricolage Grotesque` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The type system relies on two families with clearly separated roles. Bricolage Grotesque handles all display and heading work at weights 300 and 600, with aggressive negative tracking on large sizes that creates a compressed, editorial presence. The hero-display size at 51.6px (3.225rem) is tightly tracked at -0.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual language is characterized by restraint, precision, and the deliberate suppression of decorative elements. Surfaces are flat with no gradients, no texture, and no shadow except for a single subtle outer shadow (0px 4px 20px rgba(0,0,0,0.12)) that may appear on elevated elements.

## Layout Rhythm & Components
- **Layout Rhythm:** The split-view architecture divides the viewport horizontally into an image panel and content panel. The image panel occupies approximately 65% of the width and extends full-bleed to the top, left, and bottom edges. The content panel fills the remaining width with generous internal padding.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D9D9D9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#111111` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #D9D9D9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The strict split-view proportion that gives photography dominant presence
- The near-black and white color contrast that creates gallery-like restraint
- The tight negative tracking on Bricolage Grotesque display sizes
- The pill-shaped navigation controls with 1px hairline borders

**Don't:**
- Adding color to the interface palette that competes with photography
- Using shadows or gradients that break the flat surface language
- Introducing decorative elements, icons, or illustrations beyond the wordmark
- Crowding the content panel with multiple information hierarchies

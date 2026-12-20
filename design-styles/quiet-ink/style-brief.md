# Quiet Ink — Style Brief

## Aesthetic & Niche Fit
Best suited for **Coaching, Lawyer, Cafe** local businesses seeking a editorial, calm, serif, reading light-mode presence. This system's design system is built around editorial clarity and warm restraint. The visual language pairs dramatic serif display typography with highly legible sans-serif body text, creating a hierarchy that feels both literary and contemporary. The system relies on generous whitespace, a warm cream ground for marketing surfaces, and crisp white for functional and content-heavy pages.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F7F4ED`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#686664`
- **Primary Accent (`accent`):** `#1A8317` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D2CFC9`
- **Full 5-Swatch Palette:** `#F7F4ED`, `#FFFFFF`, `#1A8317`, `#686664`, `#000000`

The color model operates on a near-monochrome foundation with two functional accents. Black and near-black carry all primary information, while warm grays create depth without introducing chromatic noise. The green accent is reserved for interactive confirmation: topic exploration links, active states, and the occasional marketing highlight.

## Typography Pairing
- **Display / Headings:** `Playfair Display` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `DM Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The typographic system pairs two distinct families. Playfair Display, a sharp, high-contrast serif, handles all display and headline duties at large sizes with tight negative tracking that creates a refined, editorial density.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

This system's visual character is defined by restraint and editorial confidence. The interface avoids decorative excess, relying instead on precise typography, generous whitespace, and carefully placed line illustrations.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout system favors centered, single-column compositions for marketing content and multi-column grids for functional directories. Marketing heroes occupy the full viewport width with generous vertical padding, typically 5rem to 6.25rem, placing large display type left-aligned or centered against the warm cream ground.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D2CFC9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#1A8317` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #D2CFC9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The strict serif/sans-serif pairing: Playfair Display for display, Inter for everything functional
- The warm cream (#F7F4ED) as a marketing surface distinct from white content pages
- Full pill radius on all interactive elements; no partial rounding
- Single-pixel borders in light gray for section separation

**Don't:**
- Introducing additional colors beyond the monochrome-plus-green palette
- Using Playfair Display at small sizes or for body text
- Adding box shadows or gradients to simulate depth
- Rounding corners on images or primary content containers

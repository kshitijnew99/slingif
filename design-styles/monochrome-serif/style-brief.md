# Monochrome Serif — Style Brief

## Aesthetic & Niche Fit
Best suited for **Lawyer, Salon, Coaching** local businesses seeking a monochrome, editorial, serif, restrained light-mode presence. This system's portfolio presents a deliberately restrained, monochrome editorial system that foregrounds typography and project imagery over decorative effects. The design establishes its character through the tension between two typefaces: a warm, classical serif used for all display and body text, and a precise mono face used for labels, navigation, and metadata.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFFFF`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#6B6B6B`
- **Primary Accent (`accent`):** `#000000` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D9D9D9`
- **Full 5-Swatch Palette:** `#FFFFFF`, `#000000`, `#6B6B6B`, `#808080`, `#C0C0C0`

The color system is intentionally minimal, operating entirely in black, white, and grayscale. This restraint allows project imagery to provide the only color variation on the page, making each thumbnail or screenshot more visually significant. The palette derives from the interface itself rather than from photographic sources.

## Typography Pairing
- **Display / Headings:** `Fraunces` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `DM Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The type system is built on two families with distinct roles. Fraunces handles all display and reading text with its warm, slightly condensed serif character. DM Sans, a mono face, manages all functional and navigational text.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual language is editorial and systematic, drawing from print design and early digital aesthetics rather than contemporary gradient-heavy or shadow-based trends.

## Layout Rhythm & Components
- **Layout Rhythm:** The page structure follows a single-column centered container with internal grids for project and article collections. The header occupies a full-width band containing a status line, centered name, and right-aligned social links, all separated by horizontal rules.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D9D9D9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#000000` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #D9D9D9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The strict two-typeface hierarchy: serif for all display and reading, mono for all functional text
- The monochrome palette as a deliberate constraint; do not introduce accent colors
- The Plus Jakarta Sans avatar and arrow-button motifs as signature geometric elements
- The thick horizontal rules as primary layout organizers

**Don't:**
- Adding background colors to cards or sections beyond the surface token
- Using shadows, gradients, or blur effects
- Introducing additional icon styles beyond the Plus Jakarta Sans arrow
- Making the mono face larger than the label scale; its role is subordinate

# Gallery Neutral — Style Brief

## Aesthetic & Niche Fit
Best suited for **Salon, Cafe, Restaurant** local businesses seeking a neutral, gallery, quiet, clean light-mode presence. This system presents itself as a quiet, confident product discovery platform. The visual system strips away decoration in favor of clarity: a warm light-gray canvas holds crisp white cards, typography stays in a single weight family with subtle size gradations, and every interactive element adopts a soft pill shape. The result feels more like a well-edited print catalog than a conventional e-commerce interface.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F3F3F3`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#1A1A1A`
- **Muted Ink (`muted`):** `#757575`
- **Primary Accent (`accent`):** `#1A1A1A` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D2D2D2`
- **Full 5-Swatch Palette:** `#F3F3F3`, `#FFFFFF`, `#1A1A1A`, `#757575`, `#737373`

The palette is intentionally narrow, built on a near-monochrome foundation with one warm neutral that separates content from chrome. Every surface choice supports the goal of letting product photography provide the color. The canvas color reads as a warm light gray rather than pure white, preventing the sterility of a fully monochrome environment.

## Typography Pairing
- **Display / Headings:** `Inter` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Plus Jakarta Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The site uses Inter, a contemporary sans-serif family, in two weights: Regular for body reading and Medium for emphasis, labels, and display headings. The type system is compact, with sizes snapping to a 4px grid. Display sizes use tight negative tracking that gives headlines a crafted, editorial density.

## Radius, Shadows & Visual Language
- **Corner Radius:** `14px` standard across cards and media frames; pill or `14px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual language is defined by softness and restraint. Every interactive element is pill-shaped: the email input, category filters, navigation tabs, and search button all share the same full-rounded geometry. This creates a friendly, approachable tone that counterbalances the editorial precision of the typography.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a centered, contained model with generous outer margins and consistent internal gutters. The homepage hero occupies a full-width band with centered text alignment, while interior pages shift to left-aligned section headings with full-bleed card grids.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D2D2D2` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#1A1A1A` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `14px` radius. Secondary actions use a crisp `1px solid #D2D2D2` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `14px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The near-monochrome palette with warm gray canvas; it is the site's signature restraint
- Pill-shaped controls throughout; this geometry is the primary friendly gesture in an otherwise austere system
- Generous card padding and rounded corners; the whitespace is as important as the content
- Centered homepage hero with tight tracking on display type

**Don't:**
- Adding accent colors or gradients to the interface; the photography provides all necessary color
- Harsh shadows or elevation effects on cards; the flat layering is intentional
- Tightening page margins below 2rem on any viewport; the framed presentation requires breathing room
- Using bold weight where Medium is specified; the weight contrast is deliberately narrow

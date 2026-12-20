# Crimson Noir — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Gym, Salon** local businesses seeking a dark, crimson, dramatic, minimal dark-mode presence. This system presents a design studio identity built on deliberate contrast: a restrained, almost monastic interface system that recedes to let typographic work command attention. The visual language operates in two modes—a light editorial canvas for reading and browsing, and a deep, immersive dark ground for portfolio presentation and brand impact. The studio's own work, particularly its type design and brand identity projects, becomes the primary color and energy within the frame.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#000000`
- **Elevated Surface (`surface`):** `#1A1A1A`
- **Primary Ink (`ink`):** `#FFFFFF`
- **Muted Ink (`muted`):** `#A3A3A3`
- **Primary Accent (`accent`):** `#E10600` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#292929`
- **Full 5-Swatch Palette:** `#000000`, `#1A1A1A`, `#E10600`, `#A3A3A3`, `#FFFFFF`

The palette is intentionally narrow, built from a near-black foundation, warm neutral tones, and a single high-saturation red reserved for project-specific impact. The system derives its visual interest from photography and typographic specimens rather than interface color complexity.

## Typography Pairing
- **Display / Headings:** `Figtree` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `JetBrains Mono` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `JetBrains Mono` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The type system pairs a clean, contemporary sans-serif for all interface and editorial text with a monospace family for metadata and labels. The display of custom type specimens and project work happens through imagery rather than live web fonts, preserving the integrity of the designs shown.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual character is defined by restraint and precision. Interface elements are reduced to their essential forms: rectangles with zero border radius for cards and panels, pill shapes only for discrete call-to-action buttons. There are no drop shadows, no gradients, no glassmorphism effects.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout system favors asymmetry and intentional imbalance rather than rigid grids. The homepage presents a split composition: the studio description and call-to-action occupy the upper right quadrant while the majority of the viewport remains open, creating dramatic negative space before the project work enters below.
- **Navigation Bar:** Sticky single-row header on `#1A1A1A` with `1px solid #292929` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#E10600` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #292929` outline.
- **Cards:** Service and review cards sit on `#1A1A1A` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The stark contrast between dark presentation sections and light editorial sections
- The zero-border-radius treatment for all cards and primary containers
- The single sans-serif family for all interface typography
- The uppercase monospace label style for metadata and categories

**Don't:**
- Adding decorative shadows, gradients, or glass effects that contradict the flat material language
- Introducing additional accent colors beyond the project-specific red
- Rounding corners on project cards or image containers
- Using the light weight of Figtree at small sizes where legibility suffers

# Heritage Serif — Style Brief

## Aesthetic & Niche Fit
Best suited for **Lawyer, Doctor, Coaching** local businesses seeking a heritage, academic, serif, authoritative light-mode presence. This design system presents a distinguished academic visual system that balances institutional heritage with contemporary clarity. The design relies on a confident pairing of classical display typography—serif and tall condensed sans-serif—against the utilitarian warmth of Plus Jakarta Sans for body content. The color palette is intentionally restrained: deep navy provides authoritative structure, warm orange serves as the primary interactive accent, and a muted teal appears as a subtle decorative rule.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFFFF`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#6B6B6B`
- **Primary Accent (`accent`):** `#002855` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D9D9D9`
- **Full 5-Swatch Palette:** `#FFFFFF`, `#002855`, `#6B6B6B`, `#000000`, `#E87722`

The navy dominates the typographic hierarchy, appearing in all major headings and the persistent border lines that separate content sections. This deep blue carries institutional weight without the harshness of pure black.

## Typography Pairing
- **Display / Headings:** `Playfair Display` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `DM Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The typographic system draws on multiple families from the captured source. Playfair Display, a refined serif, handles the most prominent display moments with elegant, slightly condensed letterforms and a classical academic sensibility.

## Radius, Shadows & Visual Language
- **Corner Radius:** `10px` standard across cards and media frames; pill or `10px` for primary action buttons.
- **Shadow & Elevation:** Soft, low-opacity elevation reserved for floating cards and sticky action bars, paired with subtle 1px borders.

The visual language communicates academic excellence through restraint and precision. Photography is treated as immersive content, often full-bleed within containers, with subjects shown in active, natural contexts rather than staged portraits.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a centered, contained model with generous horizontal margins. Content areas appear to max out at approximately 1200px, creating comfortable reading measure and clear focal points. Sections are separated by substantial vertical whitespace—typically 5rem or more—allowing each content block to establish its own visual territory.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D9D9D9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#002855` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `10px` radius. Secondary actions use a crisp `1px solid #D9D9D9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `10px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The sharp-cornered, zero-radius aesthetic on all interactive and container elements
- The navy-orange color relationship for all interactive states and emphasis
- The distinctive type pairing: Playfair Display for display, DM Sans for bold structure, Plus Jakarta Sans for body
- The generous whitespace between sections—resist compressing vertical rhythm

**Don't:**
- Rounded corners on buttons, cards, or panels—the system's rectangular discipline is intentional
- Underlined links in body text; color change to orange is the established link pattern
- Background colors behind accordion content; the white canvas and border separation is sufficient
- Mixing display typefaces arbitrarily; Playfair Display and DM Sans serve distinct hierarchical roles

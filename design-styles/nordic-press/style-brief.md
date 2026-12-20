# Nordic Press — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Lawyer, Cafe** local businesses seeking a editorial, crisp, nordic, restrained light-mode presence. This system presents a restrained, editorial news experience built for readability and journalistic clarity. The design system prioritizes long-form text consumption through generous line heights, ample whitespace, and a near-monochromatic palette punctuated by strategic color accents. The visual identity centers on Open Sans as the primary typeface, deployed across all content with subtle weight variations rather than dramatic size contrasts. Inter appears as a fallback family in the font stack.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFFFF`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#6B6B6B`
- **Primary Accent (`accent`):** `#BC0404` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D9D9D9`
- **Full 5-Swatch Palette:** `#FFFFFF`, `#BC0404`, `#6B6B6B`, `#000000`, `#0A0A0A`

The palette is intentionally minimal, built around a high-contrast core with two functional accent colors. Every color serves a specific editorial or interactive purpose. The light canvas dominates every page, with ink text providing the primary reading experience.

## Typography Pairing
- **Display / Headings:** `Open Sans` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The typographic system relies on Open Sans with weight and size modulation to establish hierarchy. Open Sans serves all content needs, from body paragraphs to headings to navigation. System fonts appear in the header navigation at a slightly smaller size.

## Radius, Shadows & Visual Language
- **Corner Radius:** `0px` standard across cards and media frames; pill or `0px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual character is austere and Nordic, reflecting the publication's subject matter through design restraint. Flat planes replace dimensional effects: no shadows, no gradients, no rounded corners appear in the interface. Borders are hairline-precise at 0.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a single-column editorial model with consistent containment and measured spacing. Content occupies a centered container with moderate side padding, creating comfortable reading margins without excessive whitespace. The header presents a fixed top bar with This system logo on the left and navigation categories—News, Culture, Travel, Books—arranged horizontally with dropdown indicators.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D9D9D9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#BC0404` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `0px` radius. Secondary actions use a crisp `1px solid #D9D9D9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `0px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The spacious 1.9 line height for body text; this is the system's defining readability feature
- Single-color hyperlink treatment in action red without underline
- Flat, shadowless surfaces with hairline borders only
- Full-width photography with minimal caption styling

**Don't:**
- Cards, elevated surfaces, or rounded corners that contradict the flat editorial aesthetic
- Multiple typefaces or display fonts that compete with Open Sans
- Underlined links or button-like link treatments
- Sidebar content that interrupts the single-column reading flow

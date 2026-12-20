# Museum Ivory — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Lawyer, Spa** local businesses seeking a classical, ivory, high-contrast, warm light-mode presence. This system is built like a museum publication translated into a web page: calm, documentary, and easy to scan. The site keeps a white or warm off-white canvas, black primary text, and a restrained sage-green action color. Photography carries the emotional load. The interface stays quiet around it, using centered cards, pale section bands, and long horizontal margins to make each page feel spacious rather than busy. The strongest pattern is the overlap between image and message.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F0F0EC`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#656563`
- **Primary Accent (`accent`):** `#3175AF` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#CCCCC9`
- **Full 5-Swatch Palette:** `#F0F0EC`, `#FFFFFF`, `#3175AF`, `#656563`, `#000000`

The palette is mostly monochrome, which lets the photographs set the atmosphere. White and paper surfaces hold the structure; pale gray and warm gray sections add rhythm; `#E0DED9` and `#E5E5E5` keep separation quiet. The green `action` token is not decorative noise.

## Typography Pairing
- **Display / Headings:** `Montserrat` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Montserrat does the structural work across the site. Inter appears in narrower utility and header contexts where the page needs a more neutral, compact tone. icon glyphs supplies the social glyphs. The hierarchy comes from scale, weight, and spacing rather than from changing families.

## Radius, Shadows & Visual Language
- **Corner Radius:** `10px` standard across cards and media frames; pill or `10px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The site looks like an institutional publication with modern pacing. Surfaces are mostly flat. Shadows are rare. Corners stay square or only lightly softened. When separation is needed, the design prefers a thin rule, a background shift, or a white card floating over a photograph rather than a heavy border or drop shad.

## Layout Rhythm & Components
- **Layout Rhythm:** The desktop layout is built around a centered column with strong full-width breakouts. The header sits on a white band and stretches edge to edge, but the main content repeatedly opens into large image bands and pale section panels. That shift between contained text and expanded imagery is the key structural move.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #CCCCC9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#3175AF` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `10px` radius. Secondary actions use a crisp `1px solid #CCCCC9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `10px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep the monochrome foundation and let photography do the expressive work.
- Use Montserrat for the main hierarchy and Inter for narrow utility text.
- Keep the sage action color as the one persistent CTA tone.
- Preserve full-width image bands with white paper cards on top.

**Don't:**
- Avoid gradients, glossy button treatments, and decorative shadows.
- Avoid adding extra display families or playful serif pairings.
- Avoid hard-cornered card grids that feel like a dashboard.
- Avoid overusing the blue link tone; it should stay secondary.

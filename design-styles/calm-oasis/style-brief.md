# Calm Oasis — Style Brief

## Aesthetic & Niche Fit
Best suited for **Dentist, Clinic, Spa** local businesses seeking a calm, minimal, serene, clean light-mode presence. This system presents a health and product-safety platform with a calm, trustworthy visual system built on generous whitespace and restrained typography. The interface centers on helping users understand contamination data, water quality, and everyday product safety through clear information hierarchy and intuitive visual cues.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFFFF`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#131313`
- **Muted Ink (`muted`):** `#767676`
- **Primary Accent (`accent`):** `#FE6F61` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#DCDCDC`
- **Full 5-Swatch Palette:** `#FFFFFF`, `#FE6F61`, `#767676`, `#131313`, `#FEFCF9`

The palette is intentionally restrained, relying on a warm neutral foundation with high-contrast dark text and two semantic accent colors for status communication. The warm canvas (`#FEFCF9`) establishes the dominant field across all visible page sections, creating a soft, approachable environment that distinguishes Oasis from clinical white medical interfaces.

## Typography Pairing
- **Display / Headings:** `Lato` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Plus Jakarta Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

All text uses Lato, loaded in Regular (400) and Bold (700) weights from the source files. The system leverages weight and size variation within this single family to establish hierarchy without introducing additional typefaces. The type system is built on a 2px relative unit, with all sizes aligning to this grid.

## Radius, Shadows & Visual Language
- **Corner Radius:** `8px` standard across cards and media frames; pill or `8px` for primary action buttons.
- **Shadow & Elevation:** Soft, low-opacity elevation reserved for floating cards and sticky action bars, paired with subtle 1px borders.

The visual language communicates health transparency through clarity, restraint, and purposeful color coding. Photography and product imagery appear within device mockups or as standalone subjects, always presented cleanly against the warm canvas without decorative frames or backgrounds.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a centered, single-column model with generous horizontal margins that scale with viewport width. Content blocks stack vertically with substantial vertical rhythm, creating clear separation between functional zones. The maximum content width appears to center around approximately 1200px, with internal margins of 212.5px to 404.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #DCDCDC` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#FE6F61` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `8px` radius. Secondary actions use a crisp `1px solid #DCDCDC` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `8px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The warm off-white canvas (`#FEFCF9`) as the dominant background; this subtle warmth is essential to the approachable health aesthetic
- Single-family typography using Lato across all weights; the cohesion of this choice is central to the system's cleanliness
- Semantic color coding for safety states; users must instantly recognize green as safe and coral-red as concerning
- Generous whitespace and section padding; the breathable layout conveys transparency and reduces cognitive load

**Don't:**
- Pure white (`#FFFFFF`) as page background; it undermines the warm, approachable quality
- Additional font families; the single-family system is intentional and effective
- Heavy borders or divider lines between sections; rely on spacing and background shifts instead
- Shadow on static content cards; reserve the pronounced shadow for floating, interactive, or emphasized elements only

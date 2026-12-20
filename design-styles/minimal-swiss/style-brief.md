# Minimal Swiss — Style Brief

## Aesthetic & Niche Fit
Best suited for **Lawyer, Salon, Restaurant** local businesses seeking a swiss, minimal, gallery, monochrome light-mode presence. This design system presents a confident, gallery-like experience rooted in extreme contrast and typographic restraint. The system alternates between pure white content surfaces and immersive black sections, using a single serif type family at carefully calibrated sizes to establish hierarchy without visual noise. Editorial photography—whether partner portraits, office architecture, or project imagery—receives maximum breathing room through generous margins and a disciplined grid.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#E8E8E8`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#616161`
- **Primary Accent (`accent`):** `#1A1A1A` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#C5C5C5`
- **Full 5-Swatch Palette:** `#E8E8E8`, `#FFFFFF`, `#1A1A1A`, `#616161`, `#000000`

The palette is intentionally austere, built on a near-black ink, pure white canvas, and a narrow band of muted grays for secondary information. Color is used structurally rather than expressively—photography and project imagery supply the chromatic interest. The light mode dominates content pages: white backgrounds with #1A1A1A text.

## Typography Pairing
- **Display / Headings:** `Instrument Serif` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `DM Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `DM Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The entire typographic system is set in Instrument Serif, with the exact source file identified as Instrument Serif, designed Instrument Serif and distributed by Optimo Sarl. The face carries classical proportions with contemporary crispness, making it equally effective at display sizes and compact body settings.

## Radius, Shadows & Visual Language
- **Corner Radius:** `4px` standard across cards and media frames; pill or `4px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual language is characterized by restraint, scale, and material honesty. Photography is presented without borders, shadows, or decorative frames—images sit directly on the white background or extend to full bleed.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout system is built on a fluid grid with consistent horizontal margins and vertical section spacing. Content is typically constrained by side margins of 24px, expanding to 32px or 48px for internal padding on larger elements. The grid favors asymmetry when needed—hero sections often break the margin with full-bleed imagery offset by negative margins, while text content maintains strict alignment.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #C5C5C5` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#1A1A1A` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `4px` radius. Secondary actions use a crisp `1px solid #C5C5C5` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `4px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The stark black-white-gray palette; do not introduce accent colors for interactive states.
- The single serif family across all text roles; avoid pairing with sans-serif for UI elements.
- Generous whitespace around imagery and between sections; the site's authority depends on breathing room.
- Full-bleed photography without borders, shadows, or overlays.

**Don't:**
- Drop shadows on cards or containers; the system relies on flat planes and spacing for separation.
- Gradient backgrounds or decorative patterns; photography supplies all visual richness.
- Multiple font weights within a single component; hierarchy comes from size and color, not weight variation.
- Rounded corners on photographs; keep imagery rectilinear and direct.

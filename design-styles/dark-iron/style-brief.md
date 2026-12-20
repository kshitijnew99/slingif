# Dark Iron — Style Brief

## Aesthetic & Niche Fit
Best suited for **Gym, Coaching** local businesses seeking a dark, industrial, bold, ember dark-mode presence. This design system is a dark-first product marketing language built around the visual identity of modular, repairable computing hardware. The system uses an almost entirely black canvas with pure white typography to create dramatic contrast that lets product photography and hardware imagery dominate the visual field. An energetic orange accent color punctuates calls-to-action and interactive elements, giving the interface a sense of momentum and technical confidence.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#000000`
- **Elevated Surface (`surface`):** `#1F1F1F`
- **Primary Ink (`ink`):** `#FFFFFF`
- **Muted Ink (`muted`):** `#A3A3A3`
- **Primary Accent (`accent`):** `#F66331` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#292929`
- **Full 5-Swatch Palette:** `#000000`, `#1F1F1F`, `#F66331`, `#A3A3A3`, `#FFFFFF`

The color system operates on a principle of maximum contrast with selective warmth. The near-black canvas creates an infinite-depth field that makes hardware photography appear to float, while the orange accent provides the only saturated color in the interface, ensuring it always draws the eye to primary actions. The dark mode is not a variant but the foundational identity.

## Typography Pairing
- **Display / Headings:** `DM Sans` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The typographic system uses a single font family across all roles, relying on weight and size differentiation to establish hierarchy. DM Sans, selected for editorial clarity, provides a neutral, highly legible grotesque that feels contemporary without trendiness. All mapped families are available via Google Fonts for web production.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual language is defined by hardware photography presented with museum-like reverence against infinite black. Product shots are meticulously lit, often showing internal components, transparent casings, or exploded views that reinforce the brand's repairability ethos.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout system combines full-bleed immersive sections with contained content corridors. Maximum content width is constrained by horizontal margins of 8.25rem (132px), creating a generous but not excessive reading measure that centers content within wide viewports. Sections stack vertically with substantial padding—typically 5rem to 6rem vertical—creating clear territorial boundaries between topics.
- **Navigation Bar:** Sticky single-row header on `#1F1F1F` with `1px solid #292929` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#F66331` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #292929` outline.
- **Cards:** Service and review cards sit on `#1F1F1F` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The absolute black canvas as the default background; resist adding subtle textures or gradients
- The single orange accent for all primary actions; do not introduce additional accent colors
- The generous section spacing that creates dramatic pacing between content topics
- The hardware-forward photography with its technical, documentary quality

**Don't:**
- Adding shadows or dimensional effects to cards and buttons; the system is intentionally flat
- Using the orange accent for decorative purposes rather than functional emphasis
- Introducing border treatments beyond the minimal input underline
- Crowding the generous margins that define the content corridor

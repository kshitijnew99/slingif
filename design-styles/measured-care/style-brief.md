# Measured Care — Style Brief

## Aesthetic & Niche Fit
Best suited for **Clinic, Doctor, Coaching** local businesses seeking a clinical, sky, rounded, approachable light-mode presence. Measured presents a metabolic health platform that balances clinical credibility with approachable warmth. The design system relies on a restrained palette of soft pastels against clean white space, punctuated by confident black typography and rounded pill-shaped actions. The visual hierarchy moves users from an airy, gradient-washed hero through structured medication grids, step-by-step process illustrations, social proof carousels, and finally into a dark, immersive footer.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F7F7F7`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#686868`
- **Primary Accent (`accent`):** `#1187FA` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#D2D2D2`
- **Full 5-Swatch Palette:** `#F7F7F7`, `#FFFFFF`, `#1187FA`, `#686868`, `#000000`

The color strategy alternates between light, airy surfaces and moments of saturated accent. The foundation is nearly pure white with subtle warm and cool tints that differentiate functional zones without introducing visual noise.

## Typography Pairing
- **Display / Headings:** `Onest` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Two families drive the typographic system: Onest for all display and body text, and Inter for select supporting labels and data readouts. System sans-serif serves button labels and microcopy at small sizes. Onest carries a geometric clarity with slightly rounded terminals that echo the system's soft shapes.

## Radius, Shadows & Visual Language
- **Corner Radius:** `32px` standard across cards and media frames; pill or `32px` for primary action buttons.
- **Shadow & Elevation:** Soft, low-opacity elevation reserved for floating cards and sticky action bars, paired with subtle 1px borders.

The visual language communicates transformation through softness and precision. Every container is rounded—no sharp corners appear in the interface. Cards at 32px radius feel friendly and approachable, while pill-shaped buttons at 48px radius invite interaction without aggression.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a centered, contained model with generous breathing room. Sections stack vertically with consistent rhythm, alternating between full-bleed colored surfaces and bounded white cards. The navigation bar sits at the top with the wordmark left-aligned, primary links centered, and utility actions right-aligned.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D2D2D2` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#1187FA` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `32px` radius. Secondary actions use a crisp `1px solid #D2D2D2` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `32px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The tight negative tracking on Onest display sizes; this is essential to the modern, confident character
- The 32px card radius as the primary container shape; smaller radii feel incidental, this feels intentional
- The gradient's specific angle and stop positions; the 133-degree diagonal with 20%/44%/82% distribution creates the signature sunrise effect
- The asymmetric two-column compositions with generous white space on the text side

**Don't:**
- Sharp corners on any interactive or container element; they break the system's friendly clinical tone
- Pure black backgrounds; the muted-ink value maintains warmth and photographic depth
- Competing gradients; the two defined gradients serve distinct purposes and should not be multiplied
- Small body text below 16px for primary content; accessibility and the system's generous spacing demand readable sizes

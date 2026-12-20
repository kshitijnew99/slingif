# Sunlit Frame — Style Brief

## Aesthetic & Niche Fit
Best suited for **Salon, Cafe, Dentist** local businesses seeking a playful, sunlit, warm, bold light-mode presence. This system's digital presence communicates contemporary eyewear fashion through a disciplined interplay of extreme typographic contrast and restrained surface design. The system relies on a single condensed sans-serif display family at massive scale to create immediate visual impact, while a neutral grotesque handles all functional text with quiet efficiency. Product photography dominates the visual field, presented against muted gray surfaces that let colorful frames and lenses remain the focal point.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F5F5F5`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#676767`
- **Primary Accent (`accent`):** `#C4A574` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#D0D0D0`
- **Full 5-Swatch Palette:** `#F5F5F5`, `#FFFFFF`, `#C4A574`, `#676767`, `#000000`

The palette is intentionally minimal, built on a near-monochrome foundation with a single warm accent drawn from photographic content. Black serves as the primary action and text color, creating maximum contrast against white and light gray surfaces. The system avoids pure functional grays in favor of warmer, softer tones that complement skin tones and product photography.

## Typography Pairing
- **Display / Headings:** `Space Grotesk` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Montserrat` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Two type families divide the labor: Space Grotesk Narrow for display and Inter for everything else. The narrow condensed display face is used at extreme scale with tight leading, creating a poster-like quality that feels contemporary and fashion-forward. The grotesque body face provides neutral readability without competing for attention.

## Radius, Shadows & Visual Language
- **Corner Radius:** `32px` standard across cards and media frames; pill or `32px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The visual language balances editorial boldness with retail functionality. Photography is treated as object-focused and clean: products float against neutral backgrounds with soft shadows, never crowded by props or environments.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a centered, contained model with generous margins. Content max-width appears to sit around 1200px, with product grids breaking into equal columns. The product carousel in the visible material shows five items across, each occupying roughly 20% of the container width with consistent internal gutters.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D0D0D0` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#C4A574` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `32px` radius. Secondary actions use a crisp `1px solid #D0D0D0` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `32px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The extreme scale contrast between display and body typography—this is the system's signature
- Sharp-cornered product cards against light gray; the absence of radius is intentional and distinctive
- The single black button as the sole high-conversion action color
- Generous white space around typographic elements, particularly headlines

**Don't:**
- Adding border radius to product cards; this would soften the editorial rigor
- Introducing additional accent colors beyond the warm tan; the system derives color energy from product photography
- Using the display face at small sizes; its condensed proportions become illegible below 1.5rem
- Shadow effects on cards or containers; the flat plane aesthetic is integral

# Craft Market — Style Brief

## Aesthetic & Niche Fit
Best suited for **Cafe, Restaurant, Salon** local businesses seeking a craft, terracotta, warm, serif light-mode presence. This system's visual system balances handmade warmth with marketplace clarity. The brand presents itself through an orange logomark that signals creative energy, while the interface relies on a disciplined pairing of an editorial serif for moments of storytelling and a neutral sans-serif for navigation, search, and product information. The homepage experience moves from a clean white header through rich photographic content into a deep blue footer that grounds the page with institutional weight.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFBE6`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#222222`
- **Muted Ink (`muted`):** `#7F7D74`
- **Primary Accent (`accent`):** `#F1641E` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#DEDAC9`
- **Full 5-Swatch Palette:** `#FFFBE6`, `#FFFFFF`, `#F1641E`, `#7F7D74`, `#222222`

The color architecture follows a clear hierarchy. Brand-orange functions as the singular accent, reserved for the logo and primary calls-to-action to maintain its impact. Ink and canvas form the core reading pair, with ink providing sufficient contrast against all light surfaces.

## Typography Pairing
- **Display / Headings:** `Merriweather` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `DM Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `DM Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The type system depends on the contrast between Merriweather's light weight and DM Sans's medium weight. Merriweather carries editorial presence at display sizes, with its light weight preventing heaviness even at large scales.

## Radius, Shadows & Visual Language
- **Corner Radius:** `12px` standard across cards and media frames; pill or `12px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

Photography drives the visual experience, with UI elements designed to frame rather than compete. Product images appear with rounded corners at 0.75rem, creating soft edges that echo the handmade quality of marketplace goods.

## Layout Rhythm & Components
- **Layout Rhythm:** The page structure follows a centered container model with full-bleed sections for promotional content and the footer. The header maintains a fixed or sticky position with horizontal distribution: logo left, search center, utility actions right. Below the header, a secondary navigation bar presents category pills in a horizontal scroll or wrap arrangement.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #DEDAC9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#F1641E` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `12px` radius. Secondary actions use a crisp `1px solid #DEDAC9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `12px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- The serif/sans-serif pairing for display and functional text
- Full-bleed color sections as primary zoning mechanism
- Pill-shaped interactive elements for search and actions
- Orange brand mark against white or dark blue only

**Don't:**
- Shadows as primary elevation strategy
- Additional accent colors competing with brand-orange
- Sharp-cornered cards or buttons in consumer-facing contexts
- Heavy type weights in Merriweather display settings

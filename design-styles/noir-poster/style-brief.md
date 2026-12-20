# Noir Poster — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Salon, Cafe** local businesses seeking a dark, noir, poster, editorial dark-mode presence. This system treats each screen as a poster or product sheet rather than as a standard web layout. The visual language is blunt and theatrical: one saturated red field, oversized black display type, compact sans text, and bottle-led product photography that stays separate from the background instead of dissolving into it. The home page feels like a pasted poster wall; the menu becomes a full-screen typographic panel; the shop and product pages flip to white and settle into a quieter editorial rhythm.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#000000`
- **Elevated Surface (`surface`):** `#282828`
- **Primary Ink (`ink`):** `#FFFFFF`
- **Muted Ink (`muted`):** `#A3A3A3`
- **Primary Accent (`accent`):** `#FF0000` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#292929`
- **Full 5-Swatch Palette:** `#000000`, `#282828`, `#FF0000`, `#A3A3A3`, `#FFFFFF`

The palette is intentionally tiny, but it is not flat. The main action red fills the poster screens and the footer band. Black is the letter color, the mark color, and the strongest utility text. White is the product-page ground and the clean counterweight that lets the bottles and copy breathe.

## Typography Pairing
- **Display / Headings:** `Cormorant Garamond` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Work Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Cormorant Garamond carries the identity voice: the home wordmark, the menu links, the large product names, and the sticker-like callouts all depend on it. Its rhythm is hand-drawn, high-contrast, and slightly unruly, which gives the site its theatrical edge.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

This system has a rough, collage-like confidence. The page surfaces feel printed rather than engineered. The red areas behave like poster paper, and the white areas behave like product sheets. The tilted photos and bottle images add a cut-and-paste energy that keeps the brand human and slightly mischievous.

## Layout Rhythm & Components
- **Layout Rhythm:** The home page reads as a full-bleed red poster with a centered stacked wordmark. Small photos sit around it at casual angles, like pasted snapshots rather than framed cards. The composition is asymmetrical but still balanced by the scale of the title. The key move is to let the wordmark dominate the field while the surrounding images remain secondary and slightly off-kilter.
- **Navigation Bar:** Sticky single-row header on `#282828` with `1px solid #292929` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#FF0000` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #292929` outline.
- **Cards:** Service and review cards sit on `#282828` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep the red field loud and uninterrupted when the page needs to feel like a poster.
- Keep the display face large and irregular; it is the brand, not a decorative accent.
- Keep product photography isolated as objects or tiles, not as a full-page wash.
- Keep contrast blunt: red/black, white/black, and very little in between.

**Don't:**
- Avoid soft pastel palettes, subtle gradients, and anything that turns the site into a polite ecommerce layout.
- Avoid generic header bars, card shadows, and nested rounded containers.
- Avoid shrinking the menu into a conventional app drawer.
- Avoid replacing the hand-drawn display face with a tidy sans serif.

# Bare Atelier — Style Brief

## Aesthetic & Niche Fit
Best suited for **Salon, Spa** local businesses seeking a minimal, atelier, bold, modern light-mode presence. This system uses a near-invisible storefront frame so the products and the page voice can stay in front. The home page opens with a tiny utility ticker, a sparse uppercase navigation line, a centered barcode wordmark, and a single oversized headline. Below that, a full-width product band shows pale packaging against a white field, so the page feels airy rather than boxed in. The same system repeats across the about, rewards, and login pages.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F6F6F3`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#676766`
- **Primary Accent (`accent`):** `#FF6B18` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#D1D1CF`
- **Full 5-Swatch Palette:** `#F6F6F3`, `#FFFFFF`, `#FF6B18`, `#676766`, `#000000`

The system is light-first. The canvas stays pale, the paper surfaces stay white, and the strongest visual weight comes from black ink and thin rules. Dark is used only for text, the barcode mark, and the deepest footer or utility text.

## Typography Pairing
- **Display / Headings:** `Inter` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `JetBrains Mono` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `JetBrains Mono` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Inter carries the big statements, the about copy, the login form, the footer, and most navigation. JetBrains Mono is the smaller utility voice: the ticker, tiny labels, reward amounts, and other compact informational text. The hierarchy depends on size, spacing, and a few weight changes rather than on many families or ornate styling.

## Radius, Shadows & Visual Language
- **Corner Radius:** `14px` standard across cards and media frames; pill or `14px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

This system is defined by restraint. The page frame is almost monochrome, so the products and the words can supply the character. Thin rules separate rows, fields, and tables. Rounded corners appear in a few controlled places: the about portrait card, the reward tiles, and the small pills.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout is built around a centered column and a few very wide horizontal chapters. On the home page, the top rail spans the width of the viewport but remains visually light. The headline then sits in a broad centered zone with generous space above and below, so the eye lands on the product strip without distraction.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D1D1CF` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#FF6B18` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `14px` radius. Secondary actions use a crisp `1px solid #D1D1CF` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `14px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep the page mostly white, black, and gray so the products stay in front.
- Keep the barcode identity and uppercase utility language.
- Keep the large headline scale and the wide breathing room around it.
- Keep orange limited to reward emphasis and other narrow calls to action.

**Don't:**
- Avoid heavy shadows, glossy cards, and layered gradients.
- Avoid adding extra accent colors that compete with the orange line.
- Avoid filling the page with small rounded boxes; the layout should stay open.
- Avoid mixing many font families or adding decorative display faces.

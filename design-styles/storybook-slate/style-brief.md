# Storybook Slate — Style Brief

## Aesthetic & Niche Fit
Best suited for **Cafe, Coaching, Salon** local businesses seeking a warm, bookish, calm, serif light-mode presence. This system's visual system presents reading as a calm, app-like storefront rather than a dense catalog tool. The page uses a spare white canvas, then brings in large serif statements, tidy content columns, and rows of book covers that do most of the visual talking. The result feels editorial but not fussy: the type is graceful, the chrome is quiet, and the books remain the main attraction. The system moves between a few clear moods. One mode is bright and open, with generous white space and narrow content bands.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#FFFFFF`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#6B6B6B`
- **Primary Accent (`accent`):** `#116ECD` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D9D9D9`
- **Full 5-Swatch Palette:** `#FFFFFF`, `#116ECD`, `#6B6B6B`, `#000000`, `#161015`

This system relies on a very small UI palette. White sets the page canvas, deep near-black handles serious surfaces and dark buttons, and warm charcoal lines hold the structure together. The ink color is softer than pure black, which keeps body text and headings from feeling harsh. The strongest black remains useful for small marks and the heaviest text accents.

## Typography Pairing
- **Display / Headings:** `Source Serif 4` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The page uses two material families: **Source Serif 4** for the editorial voice and **Inter** for interface text. Source Serif 4 gives the site its bookstore feel. It appears in the biggest statements, section headers, and other moments where the design wants a slower, more literary rhythm.

## Radius, Shadows & Visual Language
- **Corner Radius:** `10px` standard across cards and media frames; pill or `10px` for primary action buttons.
- **Shadow & Elevation:** Soft, low-opacity elevation reserved for floating cards and sticky action bars, paired with subtle 1px borders.

This system's visual language balances three things: editorial type, app utility, and book-cover imagery. The serif display type gives the brand a literary identity without making the page feel old-fashioned. Inter pulls the system back toward clarity whenever the design needs labels, pricing, or account actions.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout is built around a very narrow reading lane centered in a much wider page. That choice is especially clear in the store surface, where content sits between huge side gutters and the visual weight stays concentrated in the middle. The page never tries to fill every inch; instead it keeps a calm column, then lets cover art and headline scale supply the energy.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D9D9D9` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#116ECD` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `10px` radius. Secondary actions use a crisp `1px solid #D9D9D9` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `10px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep the serif display type reserved for the biggest statements and shelf headings.
- Keep Inter for any text that behaves like UI, metadata, form copy, or price text.
- Keep the page mostly white so the book art and the headline scale do the visual work.
- Keep the blue action color consistent across links, active cues, and small emphasis marks.

**Don't:**
- Avoid adding extra accent colors to chrome when the book art already carries the palette.
- Avoid turning shelves into dense dashboards with too many tiny fields.
- Avoid replacing thin rules with heavy boxes around every row.
- Avoid using serif text for labels, prices, or utility controls.

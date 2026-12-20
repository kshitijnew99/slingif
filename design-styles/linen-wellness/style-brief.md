# Linen Wellness — Style Brief

## Aesthetic & Niche Fit
Best suited for **Spa, Clinic, Salon** local businesses seeking a linen, editorial, wellness, serif light-mode presence. This system's web presence reads like a printed field journal that learned to breathe. The default surface is a warm paper cream (`{colors.canvas}` — #f7f1e8) rather than white, and everything sits on it with generous air: a light, high-contrast serif for the big statements, a calm grotesque sans for everything you actually read, and full-bleed lifestyle photography that carries most of the emotional weight.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F7F1E8`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#686561`
- **Primary Accent (`accent`):** `#684D07` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D2CDC5`
- **Full 5-Swatch Palette:** `#F7F1E8`, `#FFFFFF`, `#684D07`, `#686561`, `#000000`

> Source pages analysed: the homepage, This system 5 store page, the Activity & Movement page, and the Clinical & Science Experts page. The palette below reconciles all four into one system. - **Action Blue** (`{colors.primary}` — #2a72de): the single conversion color. Fills the primary CTA pill ("Explore", "Shop All Products") with `{colors.on-primary}` text.

## Typography Pairing
- **Display / Headings:** `Instrument Serif` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Two families carry the entire system, and the tension between them is the point. - **Instrument Serif** (`{typography.display}`, `{typography.heading-1}`, `{typography.heading-2}`, `{typography.lead}`): a light, high-contrast transitional serif used for display headlines, section titles, and the occasional light-serif lead paragraph.

## Radius, Shadows & Visual Language
- **Corner Radius:** `6px` standard across cards and media frames; pill or `6px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

Depth is understated. On cream, sections separate through the surface-world shift (cream → black → silver) and hairline dividers rather than heavy elevation. Where shadows appear, they are soft, warm, and low-opacity — never hard or high-contrast.

## Layout Rhythm & Components
- **Layout Rhythm:** - **Base unit**: 8px. - **Tokens**: `{spacing.xxs}` 4px · `{spacing.xs}` 8px · `{spacing.sm}` 12px · `{spacing.md}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px. - Card interiors sit at `{spacing.lg}`; tight utility groupings (form padding, chip padding) at `{spacing.sm}`–`{spacing.md}`.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D2CDC5` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#684D07` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `6px` radius. Secondary actions use a crisp `1px solid #D2CDC5` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `6px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Reserve `{colors.primary}` strictly for the primary conversion CTA — one blue moment per view, maximum.
- Default every surface to `{colors.canvas}` (warm paper), not white. White (`{colors.surface}`) is for elevated cards and inputs, not backgrounds.
- Use `{colors.stone}` for the wordmark, secondary pills, outlines, form fills, and links — it is the workhorse neutral.
- Pair `{typography.display}` (thin serif) at large sizes with `{typography.body}` (grotesque) for reading; let scale create hierarchy.

**Don't:**
- Don't use `{colors.primary}` for links, accents, icons, or decorative fills — it must stay unique to the primary CTA.
- Don't put the mustard/olive accent colors on buttons — they are surfaces and illustration, never actions.
- Don't set body copy in `{typography.display}`; the thin serif is display-only and gets illegible at small sizes.
- Don't default backgrounds to white — it breaks the warm-paper identity.

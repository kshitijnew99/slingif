# Warm Hearth — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Cafe, Spa** local businesses seeking a warm, hospitality, rounded, coral light-mode presence. This system is the canonical example of a generous, photography-led consumer marketplace. The base canvas is **pure white** (`{colors.canvas}` — #ffffff) with deep near-black ink (`{colors.ink}` — #222222) for headlines and body, and a single voltage of **Rausch** (`{colors.primary}` — #ff385c) carrying every primary CTA, the search-button orb, the heart save state, and inline brand links. There is no secondary brand color in mainline marketing — the **Luxe purple** (`{colors.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#EBEBEB`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#636363`
- **Primary Accent (`accent`):** `#B32505` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#C8C8C8`
- **Full 5-Swatch Palette:** `#EBEBEB`, `#FFFFFF`, `#B32505`, `#636363`, `#000000`

- **Rausch** (`{colors.primary}` — #ff385c): The single brand color. Used for primary CTA backgrounds (Reserve, Continue), the search orb, the heart save state on property cards, and inline brand links. The most recognizable color in consumer travel. - **Rausch Active** (`{colors.primary-active}` — #e00b41): The press / pointer-down variant — slightly more saturated.

## Typography Pairing
- **Display / Headings:** `Plus Jakarta Sans` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Roboto` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The system runs **Plus Jakarta Sans** for everything — display, body, navigation, captions, microcopy. Fallbacks walk `Plus Jakarta Sans, Inter, system-ui, Roboto, "Inter", sans-serif`. **Plus Jakarta Sans** is the historic in-house typeface still kept as the first non-variable fallback; system stacks back it up.

## Radius, Shadows & Visual Language
- **Corner Radius:** `14px` standard across cards and media frames; pill or `14px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.


## Layout Rhythm & Components
- **Layout Rhythm:** - **Base unit:** 4px (with 2px micro-step). - **Tokens:** `{spacing.xxs}` 2px · `{spacing.xs}` 4px · `{spacing.sm}` 8px · `{spacing.md}` 12px · `{spacing.base}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 64px. - **Section padding (vertical):** `{spacing.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #C8C8C8` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#B32505` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `14px` radius. Secondary actions use a crisp `1px solid #C8C8C8` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `14px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Maintain high contrast between primary ink (#000000) and canvas (#EBEBEB) across mobile and desktop viewports.
- Lead with Plus Jakarta Sans for hero headings and section titles, anchored by Inter for scannable service descriptions and hours.
- Keep primary WhatsApp and call-to-action buttons filled in #B32505 with #FFFFFF text and 14px corner geometry.
- Use generous section padding (64px–96px desktop, 40px–56px mobile) so trust signals, reviews, and booking actions breathe.

**Don't:**
- Do not introduce extra unrelated font families or unstyled default browser blues.
- Do not crowd service cards with dense borders, heavy shadows, or multi-color badges.
- Do not copy any third-party brand identity, wordmark, or placeholder domain copy.
- Do not hide primary booking or click-to-call actions below noisy hero decorations.

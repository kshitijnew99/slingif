# Mint Ledger — Style Brief

## Aesthetic & Niche Fit
Best suited for **Dentist, Coaching, Lawyer** local businesses seeking a fresh, mint, bold, crisp light-mode presence. This system — the global money-transfer brand — wears its identity in a single signature pairing: a vivid lime-green `{colors.primary}` (`#9fe870`) used as the CTA pill and brand accent, set against a pale sage-tinted canvas `{colors.canvas-soft}` (`#e8ebe6`) that runs across the hero band, and a near-black ink `{colors.ink}` (`#0e0f0c`) with a hint of warmth from the brand's underlying olive cast.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#CDFFAD`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#0E0F0C`
- **Muted Ink (`muted`):** `#5E7450`
- **Primary Accent (`accent`):** `#163300` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#B0DB95`
- **Full 5-Swatch Palette:** `#CDFFAD`, `#FFFFFF`, `#163300`, `#5E7450`, `#0E0F0C`

- **this system Green** (`{colors.primary}` — `#9fe870`): The brand's universal CTA color. Every primary button, every "Send money" pill, the brand's logo accent. - **this system Green Hover** (`{colors.primary-active}` — `#cdffad`): The lighter green for active state. - **this system Green Neutral** (`{colors.

## Typography Pairing
- **Display / Headings:** `Space Grotesk` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Plus Jakarta Sans` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

Two faces ladder the system: 1. **Space Grotesk** — proprietary geometric sans with an unusually heavy weight 900 used for all hero displays. The face is the brand's typographic signature. Always at weight 900, never lighter on the marketing surface. 2. **Inter** — used for sub-displays (weight 600), all body, and form labels.

## Radius, Shadows & Visual Language
- **Corner Radius:** `14px` standard across cards and media frames; pill or `14px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The brand uses surface contrast (`{colors.canvas-soft}` background vs `{colors.canvas}` cards) as the primary elevation cue.

## Layout Rhythm & Components
- **Layout Rhythm:** - **Base unit**: 4 px. - **Tokens**: `{spacing.xxs}` 2 px · `{spacing.xs}` 4 px · `{spacing.sm}` 8 px · `{spacing.md}` 12 px · `{spacing.lg}` 16 px · `{spacing.xl}` 24 px · `{spacing.2xl}` 32 px · `{spacing.3xl}` 48 px. - **Section padding**: bands use `{spacing.3xl}` 48 px top/bottom on desktop. - **Card interior**: cards at `{spacing.xl}` 24 px. - Marketing container centres at ~1200 px.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #B0DB95` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#163300` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `14px` radius. Secondary actions use a crisp `1px solid #B0DB95` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `14px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Reserve `{colors.primary}` this system green for every primary CTA. The lime-green pill IS the brand's conversion signature.
- Set hero headlines in `{typography.display-mega}` / `{typography.display-xl}` Space Grotesk weight 900. Never lighter.
- Use `{rounded.xl}` 24 px for buttons and cards. The generous radius is the brand's friendliness signature.
- Cycle page surfaces in `{colors.canvas-soft}` sage canvas → `{colors.canvas}` white cards. Surface contrast carries elevation.

**Don't:**
- Don't introduce a second brand accent. This system green is the sole identity colour.
- Don't render the hero in weight 700 or lighter. The brand's display weight is 900.
- Don't render CTAs as sharp rectangles. The 24 px pill geometry is non-negotiable.
- Don't pair the green CTA with a green background. The brand always sits this system green on neutral surfaces (sage / white / ink).

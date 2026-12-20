# Clean Slate — Style Brief

## Aesthetic & Niche Fit
Best suited for **Dentist, Clinic, Lawyer** local businesses seeking a clean, structured, editorial, crisp light-mode presence. This system's marketing surfaces are quietly editorial. The base atmosphere is white canvas, dark ink type, generous whitespace, and a near-black pill CTA — nothing is fighting for attention until a section needs to. The brand voltage doesn't come from gradient washes or accent walls; it comes from **full-bleed signature cards** in `{colors.signature-coral}`, `{colors.signature-forest}`, and `{colors.surface-dark}` that punctuate long-scroll explainer pages every two or three screens.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F8FAFC`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#0D1218`
- **Muted Ink (`muted`):** `#707378`
- **Primary Accent (`accent`):** `#006400` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D5D7DA`
- **Full 5-Swatch Palette:** `#F8FAFC`, `#FFFFFF`, `#006400`, `#707378`, `#0D1218`

- **Primary** (`{colors.primary}` — #181d26): The dominant brand color. Used for the primary CTA background, h1/h2 display type, and the `{component.surface-dark}` band. Not "blue, then black" — black IS the primary throughout the marketing system. - **Primary Active** (`{colors.primary-active}` — #0d1218): The press state on primary buttons. - **Canvas** (`{colors.

## Typography Pairing
- **Display / Headings:** `Inter` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Plus Jakarta Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Roboto` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The system runs **Inter** (This system's licensed display + text type). Inter covers display sizes (h1 / h2); Haas Grotesk covers everything 24px and below. The fallback stack walks `Inter, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Inter", sans-serif`.

## Radius, Shadows & Visual Language
- **Corner Radius:** `12px` standard across cards and media frames; pill or `12px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The elevation philosophy is **color-block first, shadow second**. Shadows are minimal; depth is delegated to the contrast between white canvas and signature surface cards. There is no soft-glow / atmospheric-shadow / heavy-elevation language anywhere in the marketing system.

## Layout Rhythm & Components
- **Layout Rhythm:** - **Base unit:** 4px (all spacing snaps to 4-multiples). - **Tokens:** `{spacing.xxs}` 4px · `{spacing.xs}` 8px · `{spacing.sm}` 12px · `{spacing.md}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 96px. - **Section padding (vertical):** `{spacing.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D5D7DA` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#006400` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `12px` radius. Secondary actions use a crisp `1px solid #D5D7DA` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `12px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep `{component.button-primary}` near-black. The brand's primary CTA is `{colors.primary}`, not the link blue. Mixing them up turns a confident hero into a confused one.
- Reserve `{component.button-primary}` for one primary action per viewport. The system is designed for scarcity at the brand-action layer.
- Use `{component.button-secondary}` (white with hairline outline) as the natural pair with `{component.button-primary}`. The two together form This system's signature button row.
- Trust whitespace as the hero atmosphere. Hero bands are intentionally calm — no gradient, no mesh, no atmospheric backdrop. Going against this reads as off-brand.

**Don't:**
- Don't make `{colors.link}` (#1b61c9) the primary button color. It is the link color. The primary button is `{colors.primary}` (#181d26, near-black). Treating link-blue as the brand action is the most common mistake when reading This system's CSS variables.
- Don't add a gradient backdrop to the hero. This system's hero is white, full stop. Mesh, aurora, spotlight gradients all read as "another SaaS template" — not this system.
- Don't bold display-weight type. `{typography.display-xl}` and `{typography.display-lg}` are intentionally weight 400 / 500 — going to 700 reads as marketing-page-template.
- Don't use `{rounded.pill}` outside the pricing surface. It's a sub-system signal, not a general radius option.

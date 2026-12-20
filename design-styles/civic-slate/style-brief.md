# Civic Slate — Style Brief

## Aesthetic & Niche Fit
Best suited for **Lawyer, Doctor, Dentist** local businesses seeking a institutional, calm, slate, authoritative light-mode presence. This system uses a calm but forceful banking language. The pages are built on a white field with a deep blue-violet brand color, oversized rounded buttons, and a clear editorial order: logo, navigation, headline, image, explanation, then a practical next step. The result feels modern and direct rather than ornate. It looks like a financial site that wants to explain itself quickly and then get out of the way. The same visual system repeats across consumer banking and BaaS content.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F8F8F2`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#07021D`
- **Muted Ink (`muted`):** `#6C6976`
- **Primary Accent (`accent`):** `#2B0AFF` (foreground `onAccent`: `#FFFFFF`)
- **Hairline Border (`border`):** `#D4D3D2`
- **Full 5-Swatch Palette:** `#F8F8F2`, `#FFFFFF`, `#2B0AFF`, `#6C6976`, `#07021D`

This system keeps the palette narrow and legible. The brand color is the loudest note on the page, and everything else supports it. White and a warm off-white fill most surfaces. Deep navy and soft indigo handle text. A muted gray appears in rules, metadata, and secondary copy. Lime is a small accent used sparingly in icon and syntax details.

## Typography Pairing
- **Display / Headings:** `DM Sans` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Inter` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

DM Sans carries the whole site, from the main hero to the smallest legal line. The family is used in regular, medium, semibold, and bold strengths to separate hierarchy without changing tone. System appears only in code and API sample areas, where the page needs a compact technical voice.

## Radius, Shadows & Visual Language
- **Corner Radius:** `14px` standard across cards and media frames; pill or `14px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

This system feels like a financial brand that wants to look practical, modern, and steady. Its strongest visual habits are easy to name: - Clean white surfaces and sharp dark text. - Blue-violet used as the only persistent action color. - Large, friendly photography with soft daylight and domestic settings.

## Layout Rhythm & Components
- **Layout Rhythm:** The site is built on a wide centered grid with generous side gutters. On desktop, content sits well inside the canvas rather than touching the viewport edges. The home page and the consumer pages use long vertical sections with broad breathing room, while the BaaS pages shift into more modular story blocks.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #D4D3D2` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#2B0AFF` fill with `#FFFFFF` label, generous horizontal padding (`24px–28px`), and `14px` radius. Secondary actions use a crisp `1px solid #D4D3D2` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `14px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep the white canvas as the default page field.
- Use DM Sans for nearly all visible text.
- Keep the blue-violet action color consistent across buttons, links, and active markers.
- Preserve the wide gutters and spacious chapter-like vertical rhythm.

**Don't:**
- Avoid adding a second strong brand color that competes with the blue-violet.
- Avoid heavy shadows, glossy gradients, and decorative card chrome.
- Avoid narrow text columns that make the large headlines feel cramped.
- Avoid overly complex icon styles or mixed illustration systems.

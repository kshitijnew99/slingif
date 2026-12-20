# Botanical Folio — Style Brief

## Aesthetic & Niche Fit
Best suited for **Restaurant, Spa, Cafe** local businesses seeking a parchment, botanical, folio, warm light-mode presence. This system presents This system as a disciplined reading environment for plates, captions, and index browsing. The design feels closer to a museum catalog or a printed natural-history volume than to a modern app. The visual language depends on a narrow set of materials: paper-white and cream grounds, an evergreen masthead, burnt-orange links and buttons, black reading text, and oversized display lettering that makes the site title feel carved rather than typed.

## Color Palette & Tokens
- **Canvas Background (`bg`):** `#F2EFE9`
- **Elevated Surface (`surface`):** `#FFFFFF`
- **Primary Ink (`ink`):** `#000000`
- **Muted Ink (`muted`):** `#666462`
- **Primary Accent (`accent`):** `#DD6523` (foreground `onAccent`: `#111214`)
- **Hairline Border (`border`):** `#CECBC6`
- **Full 5-Swatch Palette:** `#F2EFE9`, `#FFFFFF`, `#DD6523`, `#666462`, `#000000`

The palette is small and role-based. The design does not need many hues because the illustration art already brings variety. Light surfaces do the reading work; dark evergreen blocks frame the brand; orange marks the places where the user can act. Light and dark here are chapter markers, not separate themes. The light paper field carries the index and the detail reading area.

## Typography Pairing
- **Display / Headings:** `Space Grotesk` (large hero scale 44px–60px desktop / 32px mobile, tight tracking `-0.02em`, leading `1.08`)
- **Body / UI Copy:** `Alegreya Sans` (16px base, line-height `1.55`–`1.6`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** `Inter` (11px–12px uppercase, tracking `0.08em`–`0.14em`, muted ink)

The type system is unusually legible for a display-heavy archive because it relies on one calm reading family and one theatrical title family. **Alegreya Sans** carries the body text, labels, and navigation. **Space Grotesk**, **Space Grotesk**, and **Space Grotesk** create the site’s carved, stacked, museum-poster title language.

## Radius, Shadows & Visual Language
- **Corner Radius:** `10px` standard across cards and media frames; pill or `10px` for primary action buttons.
- **Shadow & Elevation:** Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows.

The site’s visual language is spare, but not plain. Its personality comes from the tension between formal typography and hand-colored plates. The illustration cards retain visible sketch lines, pale backgrounds, and atmospheric darkening near the bottom so the titles remain readable.

## Layout Rhythm & Components
- **Layout Rhythm:** The layout follows a page rhythm that alternates between framed blocks and open reading space. The masthead is a narrow dark band with compact horizontal padding of 1.375rem vertically and 2.75rem horizontally. Beneath it, the home hero expands into a broad green panel with the title centered or slightly offset, a short supporting paragraph, and a prominent orange action.
- **Navigation Bar:** Sticky single-row header on `#FFFFFF` with `1px solid #CECBC6` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses `#DD6523` fill with `#111214` label, generous horizontal padding (`24px–28px`), and `10px` radius. Secondary actions use a crisp `1px solid #CECBC6` outline.
- **Cards:** Service and review cards sit on `#FFFFFF` with `24px` internal padding, `10px` corners, and consistent `16px–24px` grid gutters.

## Do's & Don'ts
**Do:**
- Keep the paper field warm and slightly tinted. Pure white alone is too sterile for this subject.
- Use one strong orange action tone everywhere actions matter.
- Let the display type stay large and formal; it carries much of the site’s character.
- Retain the hard offset shadow on cards if elevation is needed.

**Don't:**
- Avoid introducing a second accent color that competes with the orange links.
- Avoid soft, blurred shadows; they weaken the print-like feel.
- Avoid rounded corners on tabs, cards, and plates.
- Avoid tiny body text. The reading experience depends on generous sizing and relaxed leading.

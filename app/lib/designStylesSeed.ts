export type DesignStyleTokens = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  onAccent: string;
  border: string;
};

export type DesignStyle = {
  id: string;
  name: string;
  niches: string[];
  moodTags: string[];
  mode: "light" | "dark";
  palette: string[];
  fonts: string[];
  radius: string;
  tokens: DesignStyleTokens;
  brief: string;
  designMd: string;
};

export const DESIGN_STYLES_SEED: DesignStyle[] = [
  {
    id: "ivory-linen",
    name: "Ivory Linen Editorial",
    niches: ["Salon", "Spa", "Cafe", "Restaurant"],
    moodTags: ["editorial", "warm", "tactile"],
    mode: "light",
    palette: ["#faf6ee", "#f1e9da", "#221d18", "#6e6256", "#8c4a2f"],
    fonts: ["Fraunces", "Plus Jakarta Sans"],
    radius: "12px",
    tokens: {
      bg: "#faf6ee",
      surface: "#ffffff",
      ink: "#221d18",
      muted: "#6e6256",
      accent: "#8c4a2f",
      onAccent: "#fffaf5",
      border: "#e2d7c5",
    },
    brief:
      "Warm ivory linen canvas (#faf6ee) paired with crisp white cards (#ffffff), espresso-charcoal ink (#221d18), and a terracotta-sienna primary accent (#8c4a2f). Use Fraunces for expressive serif headlines with tight tracking and Plus Jakarta Sans for clean UI labels, generous 12px rounded cards, thin 1px warm stone borders (#e2d7c5), and unhurried editorial spacing.",
    designMd: `# Ivory Linen Editorial — Design System

## 1. Visual Direction
Warm, tactile, hospitality-grade editorial design built on sunlit cream surfaces and crisp typographic contrast. Designed for neighbourhood salons, spas, cafes, and dining rooms that rely on craft and personal warmth.

## 2. Color Tokens
- Background: \`#faf6ee\` (warm ivory linen)
- Surface: \`#ffffff\` (elevated card surface)
- Ink: \`#221d18\` (primary heading and body text)
- Muted: \`#6e6256\` (captions, metadata, secondary labels)
- Accent: \`#8c4a2f\` (terracotta primary CTA and active highlights)
- On-Accent: \`#fffaf5\` (text on accent buttons)
- Border: \`#e2d7c5\` (1px hairline dividers and card frames)

## 3. Typography
- Display: \`Fraunces\`, Georgia, serif — H1 48–64px desktop / 32px mobile, weight 500–600, tracking -0.02em.
- Body & UI: \`Plus Jakarta Sans\`, system-ui, sans-serif — 16px body, 11px uppercase tracked eyebrows (0.18em).

## 4. Layout & Shape
- Border radius: \`12px\` for cards and media containers; \`9999px\` for primary pill CTAs.
- Section rhythm: Alternate \`#faf6ee\` canvas with \`#f1e9da\` warm sand trust strips separated by 1px \`#e2d7c5\` borders.
- Spacing: 72–96px vertical section padding on desktop, 48px on mobile.

## 5. Guardrails
- Maintain >= 4.5:1 contrast for body copy on \`#faf6ee\` and \`#ffffff\`.
- Keep accent usage focused on primary booking actions and key trust badges.`,
  },
  {
    id: "porcelain-clinic",
    name: "Porcelain Clinical Trust",
    niches: ["Dentist", "Clinic", "Doctor"],
    moodTags: ["clinical", "crisp", "trustworthy"],
    mode: "light",
    palette: ["#f7fafc", "#ffffff", "#0f1e2e", "#52657a", "#0d7c7b"],
    fonts: ["Plus Jakarta Sans", "Inter"],
    radius: "14px",
    tokens: {
      bg: "#f7fafc",
      surface: "#ffffff",
      ink: "#0f1e2e",
      muted: "#52657a",
      accent: "#0d7c7b",
      onAccent: "#ffffff",
      border: "#dce6ee",
    },
    brief:
      "Clean porcelain-white medical canvas (#f7fafc) with pure white cards (#ffffff), deep navy-slate ink (#0f1e2e), and calm teal accent (#0d7c7b). Pair Plus Jakarta Sans headings with Inter body text, soft 14px card corners, subtle cool borders (#dce6ee), and structured credential-first grids.",
    designMd: `# Porcelain Clinical Trust — Design System

## 1. Visual Direction
Reassuring, hygienic, high-clarity healthcare aesthetic. Balances medical credibility with approachable warmth so patients feel confident booking an appointment in under 60 seconds.

## 2. Color Tokens
- Background: \`#f7fafc\` (cool porcelain base)
- Surface: \`#ffffff\` (elevated clinic cards and appointment panels)
- Ink: \`#0f1e2e\` (deep navy-slate text)
- Muted: \`#52657a\` (supporting details, timings, qualifications)
- Accent: \`#0d7c7b\` (calm medical teal for primary booking CTAs)
- On-Accent: \`#ffffff\`
- Border: \`#dce6ee\` (crisp 1px cool slate borders)

## 3. Typography
- Display: \`Plus Jakarta Sans\`, system-ui, sans-serif — H1 44–56px desktop / 32px mobile, weight 600–700.
- Body: \`Inter\`, system-ui, sans-serif — 16px comfortable reading measure (60ch max).

## 4. Layout & Shape
- Border radius: \`14px\` for service cards, \`10px\` for buttons and inputs.
- Cards use subtle \`0 1px 3px rgba(15, 30, 46, 0.05)\` elevation instead of heavy shadows.
- Clear visual hierarchy for doctor credentials, ratings, and clinic hours.

## 5. Guardrails
- Never use harsh neon reds or alarmist colors in normal informational states.
- Keep tap targets >= 44px height on mobile.`,
  },
  {
    id: "obsidian-kinetic",
    name: "Obsidian Kinetic Studio",
    niches: ["Gym", "Coaching", "Salon"],
    moodTags: ["bold", "athletic", "high-contrast"],
    mode: "dark",
    palette: ["#0d0f12", "#161a20", "#f4f6f8", "#9aa3b0", "#d9f94e"],
    fonts: ["Space Grotesk", "DM Sans"],
    radius: "8px",
    tokens: {
      bg: "#0d0f12",
      surface: "#161a20",
      ink: "#f4f6f8",
      muted: "#9aa3b0",
      accent: "#d9f94e",
      onAccent: "#0d0f12",
      border: "#282e38",
    },
    brief:
      "High-energy dark obsidian canvas (#0d0f12) with graphite surface cards (#161a20), crisp off-white ink (#f4f6f8), and electric volt-lime accent (#d9f94e) paired with dark ink (#0d0f12). Use Space Grotesk display headings, DM Sans body, sharp 8px architectural corners, and bold stat callouts.",
    designMd: `# Obsidian Kinetic Studio — Design System

## 1. Visual Direction
Decisive, athletic, high-contrast dark mode engineered for gyms, training studios, coaching hubs, and modern grooming lounges. Communicates momentum and measurable progress.

## 2. Color Tokens
- Background: \`#0d0f12\` (deep obsidian)
- Surface: \`#161a20\` (elevated graphite card)
- Ink: \`#f4f6f8\` (high-contrast crisp light text)
- Muted: \`#9aa3b0\` (secondary labels and specifications)
- Accent: \`#d9f94e\` (volt lime CTA and active progress markers)
- On-Accent: \`#0d0f12\` (high-contrast dark text on volt buttons)
- Border: \`#282e38\` (subtle slate hairlines)

## 3. Typography
- Display: \`Space Grotesk\`, system-ui, sans-serif — H1 48–64px desktop / 34px mobile, weight 700, tight -0.03em tracking.
- Body: \`DM Sans\`, system-ui, sans-serif — 16px, tabular numerals for stats and schedules.

## 4. Layout & Shape
- Border radius: \`8px\` across cards, badges, and primary action buttons.
- Strong horizontal bands with bold numeric proof blocks (members, ratings, years).

## 5. Guardrails
- Always pair \`#d9f94e\` backgrounds with \`#0d0f12\` text; never put white text on volt lime.`,
  },
  {
    id: "sage-botanical",
    name: "Sage Botanical Calm",
    niches: ["Spa", "Salon", "Dentist", "Clinic"],
    moodTags: ["botanical", "serene", "organic"],
    mode: "light",
    palette: ["#f3f6f1", "#ffffff", "#1b281e", "#5b6c5e", "#3b6e4c"],
    fonts: ["Cormorant Garamond", "DM Sans"],
    radius: "20px",
    tokens: {
      bg: "#f3f6f1",
      surface: "#ffffff",
      ink: "#1b281e",
      muted: "#5b6c5e",
      accent: "#3b6e4c",
      onAccent: "#f7faf6",
      border: "#d8e2d5",
    },
    brief:
      "Serene sage-tinted mist background (#f3f6f1) with luminous white surfaces (#ffffff), deep forest ink (#1b281e), and botanical moss green accent (#3b6e4c). Pair Cormorant Garamond editorial headings with DM Sans UI copy, soft 20px rounded surfaces, and airy breathing room.",
    designMd: `# Sage Botanical Calm — Design System

## 1. Visual Direction
Restorative, nature-inspired wellness aesthetic suitable for spas, holistic clinics, skin studios, and gentle family practices.

## 2. Color Tokens
- Background: \`#f3f6f1\` (soft sage mist)
- Surface: \`#ffffff\` (clean card surface)
- Ink: \`#1b281e\` (deep pine text)
- Muted: \`#5b6c5e\` (muted eucalyptus copy)
- Accent: \`#3b6e4c\` (botanical green CTA)
- On-Accent: \`#f7faf6\`
- Border: \`#d8e2d5\` (soft sage hairline)

## 3. Typography
- Display: \`Cormorant Garamond\`, Georgia, serif — H1 48–62px desktop / 34px mobile, weight 600.
- Body: \`DM Sans\`, system-ui, sans-serif — 15–16px, relaxed 1.65 line-height.

## 4. Layout & Shape
- Border radius: \`20px\` for soft organic cards, pill radius for buttons.
- Generous card padding (28–32px) and uncrowded 3-column grids.

## 5. Guardrails
- Avoid sharp corners or heavy dark drop-shadows that break the calm atmosphere.`,
  },
  {
    id: "cobalt-precision",
    name: "Cobalt Precision Grid",
    niches: ["Coaching", "Doctor", "Dentist", "Clinic", "Gym", "Lawyer"],
    moodTags: ["structured", "modern", "clear"],
    mode: "light",
    palette: ["#f5f7fb", "#ffffff", "#111827", "#5a6478", "#1d4ed8"],
    fonts: ["Outfit", "Inter"],
    radius: "10px",
    tokens: {
      bg: "#f5f7fb",
      surface: "#ffffff",
      ink: "#111827",
      muted: "#5a6478",
      accent: "#1d4ed8",
      onAccent: "#ffffff",
      border: "#dde3ef",
    },
    brief:
      "Structured cool-white grid (#f5f7fb) with crisp white panels (#ffffff), deep ink (#111827), and confident cobalt blue accent (#1d4ed8). Uses Outfit geometric headings, Inter body copy, uniform 10px corners, and scannable modular cards.",
    designMd: `# Cobalt Precision Grid — Design System

## 1. Visual Direction
Modern, disciplined, outcome-driven visual system built for coaching institutes, specialist doctors, dental centres, and legal or advisory practices that want instant clarity.

## 2. Color Tokens
- Background: \`#f5f7fb\` (cool light slate)
- Surface: \`#ffffff\` (card panels)
- Ink: \`#111827\` (near-black charcoal)
- Muted: \`#5a6478\` (neutral slate metadata)
- Accent: \`#1d4ed8\` (confident cobalt blue)
- On-Accent: \`#ffffff\`
- Border: \`#dde3ef\` (crisp 1px divider)

## 3. Typography
- Display: \`Outfit\`, system-ui, sans-serif — H1 46–58px desktop / 32px mobile, weight 600.
- Body: \`Inter\`, system-ui, sans-serif — 16px clean sans-serif.

## 4. Layout & Shape
- Border radius: \`10px\` consistently on cards, tables, and buttons.
- Modular bento/grid rhythm with crisp 1px borders and clear visual alignment.

## 5. Guardrails
- Keep blue reserved for interactive triggers and key stat highlights.`,
  },
  {
    id: "terracotta-bistro",
    name: "Terracotta Hearth Table",
    niches: ["Restaurant", "Cafe"],
    moodTags: ["artisan", "inviting", "rich"],
    mode: "light",
    palette: ["#fcf7f2", "#fffdfb", "#261812", "#755c50", "#c24127"],
    fonts: ["Playfair Display", "Work Sans"],
    radius: "16px",
    tokens: {
      bg: "#fcf7f2",
      surface: "#fffdfb",
      ink: "#261812",
      muted: "#755c50",
      accent: "#c24127",
      onAccent: "#ffffff",
      border: "#ebd9cc",
    },
    brief:
      "Appetizing warm parchment canvas (#fcf7f2) with creamy card surfaces (#fffdfb), roasted-cocoa ink (#261812), and vibrant terracotta-spice accent (#c24127). Pair Playfair Display serif headings with Work Sans body text, 16px rounded corners, and menu-style scannable blocks.",
    designMd: `# Terracotta Hearth Table — Design System

## 1. Visual Direction
Warm, welcoming culinary design tailored to local restaurants, family kitchens, bakeries, and neighbourhood cafes. Highlights dishes, timings, and instant table or WhatsApp ordering.

## 2. Color Tokens
- Background: \`#fcf7f2\` (warm parchment)
- Surface: \`#fffdfb\` (menu card surface)
- Ink: \`#261812\` (deep roasted cocoa)
- Muted: \`#755c50\` (warm umber descriptions)
- Accent: \`#c24127\` (fired terracotta primary action)
- On-Accent: \`#ffffff\`
- Border: \`#ebd9cc\` (warm clay border)

## 3. Typography
- Display: \`Playfair Display\`, Georgia, serif — H1 48–64px desktop / 32px mobile, weight 600.
- Body: \`Work Sans\`, system-ui, sans-serif — 16px clear menu and review text.

## 4. Layout & Shape
- Border radius: \`16px\` for photo and menu cards, \`12px\` for buttons.
- Structured dish/specialty rows with clear pricing/timings alignment.

## 5. Guardrails
- Keep background warm and light so food photography remains vivid and appetizing.`,
  },
  {
    id: "chambers-serif",
    name: "Chambers Classic Counsel",
    niches: ["Lawyer", "Doctor", "Coaching"],
    moodTags: ["editorial", "authoritative", "classic"],
    mode: "light",
    palette: ["#f8f7f4", "#ffffff", "#161b22", "#5c616a", "#1e3a5f"],
    fonts: ["Newsreader", "Source Sans 3"],
    radius: "4px",
    tokens: {
      bg: "#f8f7f4",
      surface: "#ffffff",
      ink: "#161b22",
      muted: "#5c616a",
      accent: "#1e3a5f",
      onAccent: "#ffffff",
      border: "#dedbd2",
    },
    brief:
      "Dignified warm-stone paper backdrop (#f8f7f4) with sharp white surfaces (#ffffff), ink-black typography (#161b22), and deep heritage navy accent (#1e3a5f). Uses Newsreader editorial serif headings, Source Sans 3 body text, restrained 4px corners, and structured practice-area columns.",
    designMd: `# Chambers Classic Counsel — Design System

## 1. Visual Direction
Understated, authoritative, print-inspired layout suited for advocates, law chambers, senior consultants, and established medical practitioners.

## 2. Color Tokens
- Background: \`#f8f7f4\` (archival warm paper)
- Surface: \`#ffffff\` (crisp document cards)
- Ink: \`#161b22\` (ink black)
- Muted: \`#5c616a\` (cool stone secondary copy)
- Accent: \`#1e3a5f\` (heritage chamber navy)
- On-Accent: \`#ffffff\`
- Border: \`#dedbd2\` (subtle ruled line)

## 3. Typography
- Display: \`Newsreader\`, Georgia, serif — H1 46–60px desktop / 32px mobile, weight 500.
- Body: \`Source Sans 3\`, system-ui, sans-serif — 16px, crisp legibility.

## 4. Layout & Shape
- Border radius: \`4px\` architectural corners for formal polish.
- Hairline horizontal rules and disciplined vertical alignment.

## 5. Guardrails
- Avoid playful gradients, excessive pill shapes, or loud decorative badges.`,
  },
  {
    id: "espresso-nocturne",
    name: "Espresso Nocturne Lounge",
    niches: ["Restaurant", "Cafe", "Lawyer", "Spa"],
    moodTags: ["editorial", "moody", "refined"],
    mode: "dark",
    palette: ["#14110f", "#1e1916", "#f5efe8", "#a89b8c", "#d4a259"],
    fonts: ["Cormorant Garamond", "Plus Jakarta Sans"],
    radius: "6px",
    tokens: {
      bg: "#14110f",
      surface: "#1e1916",
      ink: "#f5efe8",
      muted: "#a89b8c",
      accent: "#d4a259",
      onAccent: "#14110f",
      border: "#322a24",
    },
    brief:
      "Refined dark espresso canvas (#14110f) with warm roasted-umber cards (#1e1916), cream parchment ink (#f5efe8), and brushed warm-gold accent (#d4a259) with dark espresso button text (#14110f). Combines Cormorant Garamond serif headlines, Plus Jakarta Sans UI labels, and tailored 6px corners.",
    designMd: `# Espresso Nocturne Lounge — Design System

## 1. Visual Direction
Moody, intimate evening elegance suited to specialty coffee roasters, fine dining, luxury spas, and boutique advisory firms.

## 2. Color Tokens
- Background: \`#14110f\` (deep espresso)
- Surface: \`#1e1916\` (dark umber card)
- Ink: \`#f5efe8\` (warm cream typography)
- Muted: \`#a89b8c\` (soft bronze-taupe metadata)
- Accent: \`#d4a259\` (brushed warm gold)
- On-Accent: \`#14110f\` (high-contrast dark text on gold)
- Border: \`#322a24\` (subtle warm charcoal line)

## 3. Typography
- Display: \`Cormorant Garamond\`, Georgia, serif — H1 48–64px desktop / 34px mobile, weight 500–600.
- Body: \`Plus Jakarta Sans\`, system-ui, sans-serif — 15–16px, clean geometric contrast.

## 4. Layout & Shape
- Border radius: \`6px\` across cards and buttons for tailored craft.
- Generous negative space around dark surfaces; crisp 1px borders delineate sections.

## 5. Guardrails
- Keep \`#d4a259\` text paired with \`#14110f\` on filled buttons for >= 7:1 contrast.`,
  },
  {
    id: "saffron-scholar",
    name: "Saffron Scholar Studio",
    niches: ["Coaching", "Cafe", "Gym"],
    moodTags: ["bold", "energetic", "approachable"],
    mode: "light",
    palette: ["#fffdf7", "#ffffff", "#1a1714", "#665e54", "#d97706"],
    fonts: ["Bricolage Grotesque", "DM Sans"],
    radius: "12px",
    tokens: {
      bg: "#fffdf7",
      surface: "#ffffff",
      ink: "#1a1714",
      muted: "#665e54",
      accent: "#d97706",
      onAccent: "#ffffff",
      border: "#ede3cf",
    },
    brief:
      "Bright sunlit ivory backdrop (#fffdf7) with crisp white surfaces (#ffffff), deep charcoal ink (#1a1714), and energetic saffron-amber accent (#d97706). Pair Bricolage Grotesque expressive display headings with DM Sans body text, confident 12px cards, and upbeat metric strips.",
    designMd: `# Saffron Scholar Studio — Design System

## 1. Visual Direction
Optimistic, high-clarity, approachable energy for coaching centres, neighbourhood cafes, and community fitness studios.

## 2. Color Tokens
- Background: \`#fffdf7\` (warm sunlit white)
- Surface: \`#ffffff\` (elevated card surface)
- Ink: \`#1a1714\` (rich charcoal)
- Muted: \`#665e54\` (warm stone gray)
- Accent: \`#d97706\` (vibrant saffron amber)
- On-Accent: \`#ffffff\`
- Border: \`#ede3cf\` (soft wheat hairline)

## 3. Typography
- Display: \`Bricolage Grotesque\`, system-ui, sans-serif — H1 46–60px desktop / 32px mobile, weight 700.
- Body: \`DM Sans\`, system-ui, sans-serif — 16px, friendly and highly legible.

## 4. Layout & Shape
- Border radius: \`12px\` on cards and feature blocks, \`10px\` on CTAs.
- Punchy outcome cards and clear batch/schedule tables.

## 5. Guardrails
- Use deep charcoal (\`#1a1714\`) for small text; reserve \`#d97706\` for large buttons, icons, and badges.`,
  },
  {
    id: "blush-atelier",
    name: "Blush Studio Minimal",
    niches: ["Salon", "Spa", "Dentist", "Doctor"],
    moodTags: ["minimal", "soft", "polished"],
    mode: "light",
    palette: ["#fdf8f9", "#ffffff", "#23191d", "#746269", "#9f2b4e"],
    fonts: ["DM Serif Display", "DM Sans"],
    radius: "18px",
    tokens: {
      bg: "#fdf8f9",
      surface: "#ffffff",
      ink: "#23191d",
      muted: "#746269",
      accent: "#9f2b4e",
      onAccent: "#ffffff",
      border: "#eedce1",
    },
    brief:
      "Soft rose-alabaster canvas (#fdf8f9) with crisp white cards (#ffffff), deep plum-charcoal ink (#23191d), and rich berry-rose accent (#9f2b4e). Combines DM Serif Display headlines with DM Sans body text, plush 18px corners, and poised gallery-like spacing.",
    designMd: `# Blush Studio Minimal — Design System

## 1. Visual Direction
Refined, polished studio aesthetic ideal for beauty salons, cosmetic dentistry, dermatology clinics, and boutique wellness practices.

## 2. Color Tokens
- Background: \`#fdf8f9\` (soft rose-tinted alabaster)
- Surface: \`#ffffff\` (elevated clean white cards)
- Ink: \`#23191d\` (deep plum-charcoal)
- Muted: \`#746269\` (dusty mauve-gray)
- Accent: \`#9f2b4e\` (confident berry-rose CTA)
- On-Accent: \`#ffffff\`
- Border: \`#eedce1\` (delicate rose hairline)

## 3. Typography
- Display: \`DM Serif Display\`, Georgia, serif — H1 46–60px desktop / 32px mobile, weight 400.
- Body: \`DM Sans\`, system-ui, sans-serif — 16px, balanced spacing.

## 4. Layout & Shape
- Border radius: \`18px\` for cards and image frames; \`9999px\` for primary pill CTAs.
- Clean 3-column treatment/service cards with generous whitespace.

## 5. Guardrails
- Keep background tint ultra-subtle (\`#fdf8f9\`) so cards pop cleanly without feeling overly pink.`,
  },
];

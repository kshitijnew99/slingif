import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "slingif-build-v2-"));

try {
  const files = [
    "types.ts",
    "niches.ts",
    "designStylesSeed.ts",
    "designStyles.ts",
    "demoArchetypes.ts",
    "nicheRecipes.ts",
    "nicheCopy.ts",
    "demoHtml.ts",
    "buildPrompt.ts",
  ];

  const bundlePath = path.join(appDir, "data", "design-styles.json");
  if (fs.existsSync(bundlePath)) {
    fs.copyFileSync(bundlePath, path.join(tmpDir, "design-styles.json"));
  }
  const seedPath = path.join(appDir, "data", "leads-seed.json");
  fs.copyFileSync(seedPath, path.join(tmpDir, "leads-seed.json"));

  for (const file of files) {
    const raw = fs.readFileSync(path.join(appDir, "lib", file), "utf8");
    let rewritten = raw.replace(
      /from\s+["']\.\/(types|niches|designStylesSeed|designStyles|demoArchetypes|nicheRecipes|nicheCopy|demoHtml)["']/g,
      'from "./$1.ts"',
    );
    rewritten = rewritten.replace(
      /import\s+curatedBundle\s+from\s+["']@\/data\/design-styles\.json["'];?/,
      'import curatedBundle from "./design-styles.json" with { type: "json" };',
    );
    fs.writeFileSync(path.join(tmpDir, file), rewritten, "utf8");
  }

  const runner = `
import assert from "node:assert/strict";
import leadsSeed from "./leads-seed.json" with { type: "json" };
import { getDefaultStyleForLead, getStyleById } from "./designStyles.ts";
import { getAllArchetypes, getArchetypeById } from "./demoArchetypes.ts";
import { buildPrompt, demoSiteHtml } from "./buildPrompt.ts";

function extractSectionOrder(html) {
  return Array.from(html.matchAll(/<section[^>]*data-section="([^"]+)"/g), (m) => m[1]);
}

function extractHeroKind(html) {
  const m = html.match(/<section[^>]*data-hero="([^"]+)"/);
  return m ? m[1] : null;
}

function extractPromptSectionHeadings(prompt) {
  return Array.from(prompt.matchAll(/^(\\d+)\\.\\s+(.+)$/gm), (m) => ({ n: Number(m[1]), line: m[2] }));
}

// 1. 1911 Restaurant (Connaught Place, New Delhi) across 3 archetypes + all 8 archetypes
const restaurant1911 = {
  id: "lead-1911-cp",
  name: "1911 Restaurant",
  category: "Restaurant",
  address: "The Imperial, Janpath, Connaught Place, New Delhi 110001",
  city: "Connaught Place, New Delhi",
  phone: "+91 11 2334 1234",
  whatsapp: "+91 11 2334 1234",
  rating: 4.6,
  reviewsCount: 1840,
  lat: 28.6256,
  lng: 77.2186,
  photos: [
    "https://example.com/1911-dining-room.jpg",
    "https://example.com/1911-verandah.jpg",
  ],
  hours: ["Mon-Sun: 12:30 PM – 11:30 PM"],
  attributes: ["Heritage Verandah", "Private Dining", "Valet Parking"],
  priceLevel: "₹₹₹",
  menuItems: [
    { category: "Indian Classics", items: ["Dal 1911", "Awadhi Dum Biryani", "Tandoori Raan"] },
    { category: "Global Grill", items: ["Herb Roasted Chicken", "Grilled Sole"] },
  ],
  score: 91,
  scoreBreakdown: { noOrBadSite: 20, reviewVolume: 20, rating: 15, recency: 10, reachable: 16, industryFit: 10 },
  audit: {
    leadId: "lead-1911-cp",
    pageSpeedScore: 41,
    hasWebsite: true,
    mobileFriendly: false,
    https: true,
    hasSchema: false,
    loadTimeMs: 3900,
    gaps: ["No direct WhatsApp table reservation flow"],
    biggestGap: "Slow mobile menu & no direct WhatsApp table booking",
    estLostRevenuePerMonth: 75000,
  },
};

const style = getStyleById("ivory-linen") ?? getDefaultStyleForLead(restaurant1911.id, restaurant1911.category);
assert.ok(style, "Expected a valid design style");

const splitArch = getArchetypeById("editorial-split");
const menuArch = getArchetypeById("menu-first");
const fullBleedArch = getArchetypeById("full-bleed-immersive");
assert.ok(splitArch && menuArch && fullBleedArch);

const htmlSplit = demoSiteHtml(restaurant1911, style, splitArch);
const htmlMenu = demoSiteHtml(restaurant1911, style, menuArch);
const htmlBleed = demoSiteHtml(restaurant1911, style, fullBleedArch);

assert.notEqual(htmlSplit, htmlMenu);
assert.notEqual(htmlMenu, htmlBleed);
assert.notEqual(htmlSplit, htmlBleed);

assert.equal(extractHeroKind(htmlSplit), "split");
assert.equal(extractHeroKind(htmlMenu), "compact-tabs");
assert.equal(extractHeroKind(htmlBleed), "full-bleed");

assert.deepEqual(extractSectionOrder(htmlSplit), splitArch.sectionOrder);
assert.deepEqual(extractSectionOrder(htmlMenu), menuArch.sectionOrder);
assert.deepEqual(extractSectionOrder(htmlBleed), fullBleedArch.sectionOrder);

for (const [label, html, arch] of [
  ["editorial-split", htmlSplit, splitArch],
  ["menu-first", htmlMenu, menuArch],
  ["full-bleed-immersive", htmlBleed, fullBleedArch],
]) {
  assert.ok(html.includes("<iframe") && html.includes("https://maps.google.com/maps?q=28.6256,77.2186") && html.includes("output=embed"), \`\${label}: missing real Google Maps iframe\`);
  assert.ok(html.includes("data-mobile-sticky=\\"true\\"") && html.includes("sm:hidden"), \`\${label}: missing 375px sticky mobile CTA bar\`);
  assert.ok(html.includes("prefers-reduced-motion: reduce"), \`\${label}: missing reduced-motion support\`);
  assert.ok(html.includes("IntersectionObserver"), \`\${label}: missing scroll reveal observer\`);
  assert.ok(html.includes('data-tab="0"') && html.includes('data-panel="0"'), \`\${label}: missing interactive category tabs\`);
  assert.ok(html.includes("<details"), \`\${label}: missing FAQ details accordion\`);
  assert.ok(html.includes("data-count-to="), \`\${label}: missing animated numeric counters\`);
  assert.ok(html.includes("Indian Classics") && html.includes("Dal 1911"), \`\${label}: missing lead menuItems\`);
  assert.ok(html.includes("data-signature="), \`\${label}: missing signature detail\`);
  assert.ok(html.includes(\`data-archetype="\${arch.id}"\`), \`\${label}: missing archetype marker\`);

  const lower = html.toLowerCase();
  for (const forbidden of [
    "patient",
    "clinic",
    "trusted restaurant care",
    "8+",
    "lorem",
    "coming soon",
    "[google maps embed]",
    "clear pricing · experienced team · easy whatsapp booking",
  ]) {
    assert.ok(!lower.includes(forbidden), \`\${label}: found forbidden string "\${forbidden}" in HTML\`);
  }
}

// Verify all 8 archetypes produce 8 unique HTMLs and exact sectionOrder sequences
const allArchetypes = getAllArchetypes();
assert.equal(allArchetypes.length, 8);
const allHtmls = allArchetypes.map((a) => demoSiteHtml(restaurant1911, style, a));
assert.equal(new Set(allHtmls).size, 8, "All 8 archetypes must render distinct HTML");
for (const a of allArchetypes) {
  const html = demoSiteHtml(restaurant1911, style, a);
  assert.equal(extractHeroKind(html), a.heroKind);
  assert.deepEqual(extractSectionOrder(html), a.sectionOrder);
}

// Verify buildPrompt parity for 1911 Restaurant across the 3 archetypes
const promptSplit = buildPrompt(restaurant1911, "lovable", style, splitArch);
const promptMenu = buildPrompt(restaurant1911, "lovable", style, menuArch);
const promptBleed = buildPrompt(restaurant1911, "lovable", style, fullBleedArch);
assert.notEqual(promptSplit, promptMenu);
assert.notEqual(promptMenu, promptBleed);

for (const [label, p, arch] of [
  ["editorial-split", promptSplit, splitArch],
  ["menu-first", promptMenu, menuArch],
  ["full-bleed-immersive", promptBleed, fullBleedArch],
]) {
  assert.ok(p.includes(style.name) && p.includes(style.brief), \`\${label}: prompt missing style brief\`);
  assert.ok(p.includes(arch.name) && p.includes(arch.heroKind) && p.includes(arch.navKind) && p.includes(arch.footerKind), \`\${label}: prompt missing archetype fields\`);
  assert.ok(p.includes(arch.sectionOrder.join(" -> ")), \`\${label}: prompt missing sectionOrder\`);
  assert.ok(p.includes('"@type": "Restaurant"'), \`\${label}: prompt missing Restaurant schema\`);
  assert.ok(p.includes("Book Table / Order"), \`\${label}: prompt missing restaurant CTA\`);
  assert.ok(p.includes("From the Kitchen"), \`\${label}: prompt missing restaurant recipe title\`);
  assert.ok(p.includes("9. Footer"), \`\${label}: prompt missing 9. Footer\`);
  const lower = p.toLowerCase();
  for (const forbidden of ["patient", "clinic", "trusted restaurant care", "8+", "lorem", "coming soon", "[google maps embed]"]) {
    assert.ok(!lower.includes(forbidden), \`\${label}: prompt contains forbidden string "\${forbidden}"\`);
  }
}

// 2. Minimal lead (lead-04 from leads-seed.json: missing hours, reviews, photos, years, whatsapp)
const rawLead04 = leadsSeed.leads.find((l) => l.id === "lead-04");
assert.ok(rawLead04, "Expected lead-04 in leads-seed.json");
const lead04 = {
  ...rawLead04,
  audit: leadsSeed.audits["lead-04"],
  score: 72,
  scoreBreakdown: { noOrBadSite: 24, reviewVolume: 12, rating: 12, recency: 6, reachable: 10, industryFit: 8 },
};

const htmlLead04 = demoSiteHtml(lead04);
const promptLead04 = buildPrompt(lead04, "lovable");

assert.ok(htmlLead04.includes("Perfect Teeth Clinic"));
assert.ok(htmlLead04.includes('data-hairline="dentist"'), "Missing-photo minimal lead should render Hairline SVG");
assert.ok(htmlLead04.includes("https://maps.google.com/maps?q=19.0623,72.8201") && htmlLead04.includes("output=embed"));
assert.ok(htmlLead04.includes("tel:+919821444444"));
assert.ok(!htmlLead04.includes("https://wa.me/"), "Empty whatsapp should not generate wa.me/ link");
assert.ok(!htmlLead04.includes("8+"), "Minimal lead must not invent 8+ years");
assert.ok(!htmlLead04.includes("Mon:"), "Minimal lead must not invent hours");
assert.ok(!htmlLead04.toLowerCase().includes("lorem"));
assert.ok(!htmlLead04.toLowerCase().includes("coming soon"));
assert.ok(!promptLead04.includes("8+"), "Minimal lead prompt must not invent 8+ years");
assert.ok(!promptLead04.toLowerCase().includes("lorem"));

// 3. Enriched lead (lead-01 with reviews & hours)
const rawLead01 = leadsSeed.leads.find((l) => l.id === "lead-01");
assert.ok(rawLead01, "Expected lead-01 in leads-seed.json");
const lead01 = {
  ...rawLead01,
  audit: leadsSeed.audits["lead-01"],
  score: 88,
  scoreBreakdown: { noOrBadSite: 30, reviewVolume: 18, rating: 14, recency: 8, reachable: 10, industryFit: 8 },
};
const htmlLead01 = demoSiteHtml(lead01);
assert.ok(htmlLead01.includes("review-marquee-track"), "Enriched lead with reviews should render review marquee");
assert.ok(htmlLead01.includes("Rohan M."), "Enriched lead should render sourced review author");
assert.ok(htmlLead01.includes("10 AM – 8:30 PM"), "Enriched lead should render sourced hours");

console.log(
  JSON.stringify({
    ok: true,
    checkedArchetypes: allArchetypes.length,
    restaurant1911SectionOrders: {
      split: extractSectionOrder(htmlSplit),
      menu: extractSectionOrder(htmlMenu),
      bleed: extractSectionOrder(htmlBleed),
    },
    lead04FallbackOk: true,
    lead01MarqueeOk: true,
  }),
);
`;

  fs.writeFileSync(path.join(tmpDir, "run-build-v2.mjs"), runner, "utf8");
  const stdout = execFileSync(process.execPath, ["--experimental-strip-types", path.join(tmpDir, "run-build-v2.mjs")], {
    encoding: "utf8",
  });
  console.log(stdout.trim());
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "slingif-styles-check-"));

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
  const hasBundle = fs.existsSync(bundlePath);
  if (hasBundle) {
    fs.copyFileSync(bundlePath, path.join(tmpDir, "design-styles.json"));
  }
  for (const file of files) {
    const raw = fs.readFileSync(path.join(appDir, "lib", file), "utf8");
    let rewritten = raw.replace(
      /from\s+["']\.\/(types|niches|designStylesSeed|designStyles|demoArchetypes|nicheRecipes|nicheCopy|demoHtml)["']/g,
      'from "./$1.ts"',
    );
    if (hasBundle) {
      rewritten = rewritten.replace(
        /import\s+curatedBundle\s+from\s+["']@\/data\/design-styles\.json["'];?/,
        'import curatedBundle from "./design-styles.json" with { type: "json" };',
      );
    }
    fs.writeFileSync(path.join(tmpDir, file), rewritten, "utf8");
  }

  const runner = `
import assert from "node:assert/strict";
import { NICHES } from "./niches.ts";
import { DESIGN_STYLES_SEED } from "./designStylesSeed.ts";
import {
  getAllDesignStyles,
  getStyleById,
  getRecommendedStyles,
  getDefaultStyleForLead,
  pickShuffledStyle,
  registerDesignStyles,
} from "./designStyles.ts";
import { buildPrompt, demoSiteHtml } from "./buildPrompt.ts";

// 1. Seed + curated bundle invariants
const all = getAllDesignStyles();
assert.equal(DESIGN_STYLES_SEED.length, 10, "Expected 10 seed styles");
assert.ok(all.length >= 60, \`Expected >= 60 total styles with curated bundle, got \${all.length}\`);
assert.ok(all.filter((s) => s.mode === "light").length >= 8, "Expected light styles");
assert.ok(all.filter((s) => s.mode === "dark").length >= 2, "Expected dark styles");
assert.equal(new Set(all.map((s) => s.id)).size, all.length, "Style IDs must be unique");

for (const s of all) {
  assert.ok(s.brief.length > 80, \`Style \${s.id} brief too short\`);
  assert.ok(s.designMd.includes("## "), \`Style \${s.id} designMd missing sections\`);
  assert.ok(s.palette.length >= 5, \`Style \${s.id} needs 5 palette swatches\`);
  assert.ok(s.fonts.length >= 2, \`Style \${s.id} needs display + body fonts\`);
  for (const k of ["bg", "surface", "ink", "muted", "accent", "onAccent", "border"]) {
    assert.ok(s.tokens[k], \`Style \${s.id} missing token \${k}\`);
  }
}

// 2. Niche coverage & keyword matching
for (const niche of NICHES) {
  const rec = getRecommendedStyles(niche);
  assert.ok(rec.length >= 2, \`Expected >=2 recommended styles for \${niche}, got \${rec.length}\`);
}
assert.ok(getRecommendedStyles("Dental Clinic").some((s) => s.id === "porcelain-clinic"));
assert.ok(getRecommendedStyles("cosmetic dentist").some((s) => s.id === "porcelain-clinic"));
assert.equal(getRecommendedStyles("Unmapped Niche XYZ").length, all.length, "Fallback to full pool");

// 3. getStyleById
assert.equal(getStyleById("ivory-linen")?.id, "ivory-linen");
assert.equal(getStyleById("IVORY-LINEN")?.id, "ivory-linen");
assert.equal(getStyleById(null), undefined);
assert.equal(getStyleById(undefined), undefined);
assert.equal(getStyleById("non-existent"), undefined);

// 4. Deterministic default per lead + differs across leads
const d1 = getDefaultStyleForLead("lead-01", "Dentist");
const d1Repeat = getDefaultStyleForLead("lead-01", "dentist");
assert.equal(d1.id, d1Repeat.id, "Default style must be deterministic and case-insensitive on niche");

const dentistDefaults = new Set(
  ["lead-01", "lead-02", "lead-03", "lead-04", "lead-05", "lead-06"].map(
    (id) => getDefaultStyleForLead(id, "Dentist").id,
  ),
);
assert.ok(
  dentistDefaults.size >= 2,
  \`Expected distinct default styles across dentist leads, got \${[...dentistDefaults].join(", ")}\`,
);

// 5. pickShuffledStyle never repeats currentId
for (const s of all) {
  const next = pickShuffledStyle(s.id, "Dentist");
  assert.notEqual(next.id, s.id, \`pickShuffledStyle returned same id \${s.id}\`);
}

// 6. External bundle registration hook
const baseCount = all.length;
const customStyle = { ...all[0], id: "custom-mumbai-modern", name: "Mumbai Studio Clean" };
registerDesignStyles([customStyle]);
assert.equal(getAllDesignStyles().length, baseCount + 1);
assert.equal(getStyleById("custom-mumbai-modern")?.name, "Mumbai Studio Clean");
registerDesignStyles([]);
assert.equal(getAllDesignStyles().length, baseCount);

// 7. buildPrompt & demoSiteHtml checks
const sampleLead = {
  id: "lead-01",
  name: "Smile Studio Dental Clinic",
  category: "Dentist",
  address: "Linking Road, Bandra West, Mumbai",
  city: "Bandra, Mumbai",
  phone: "+91 98201 11111",
  whatsapp: "+91 98201 11111",
  rating: 4.7,
  reviewsCount: 142,
  lat: 19.0596,
  lng: 72.8295,
  yearsInBusiness: 8,
  score: 88,
  scoreBreakdown: { noOrBadSite: 30, reviewVolume: 18, rating: 14, recency: 8, reachable: 10, industryFit: 8 },
  audit: {
    leadId: "lead-01",
    pageSpeedScore: 34,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 4200,
    gaps: ["No website"],
    biggestGap: "No website — losing high-intent patients on Google Maps",
    estLostRevenuePerMonth: 45000,
  },
};

const lightStyle = getStyleById("porcelain-clinic");
const darkStyle = getStyleById("obsidian-kinetic");
const editorialStyle = getStyleById("ivory-linen");
assert.ok(lightStyle && darkStyle && editorialStyle);

const promptDefault = buildPrompt(sampleLead, "lovable");
const promptLight = buildPrompt(sampleLead, "lovable", lightStyle);
const promptDark = buildPrompt(sampleLead, "lovable", darkStyle);

assert.notEqual(promptLight, promptDark, "buildPrompt must change when style changes");
for (const p of [promptDefault, promptLight, promptDark]) {
  assert.ok(p.includes('lang="en-IN"'));
  assert.ok(p.includes("wa.me/919820111111"));
  assert.ok(p.includes("tel:+919820111111"));
  assert.ok(p.includes("zaroorat padne pe call kariye"));
  assert.ok(p.includes("JSON-LD"));
  assert.ok(p.includes("Lighthouse mobile 90+"));
  assert.ok(p.includes("9. Footer:"));
  assert.ok(
    p.includes(
      "Use this design system for visual style only. Do not copy any brand name, logo, or copy. Business name and content come only from lead data.",
    ),
  );
}
assert.ok(promptDark.includes(darkStyle.name));
assert.ok(promptDark.includes(darkStyle.brief));

const html1Arg = demoSiteHtml(sampleLead);
const htmlDark = demoSiteHtml(sampleLead, darkStyle);
const htmlEditorial = demoSiteHtml(sampleLead, editorialStyle);

assert.notEqual(html1Arg, htmlDark, "demoSiteHtml must change when style changes");
assert.notEqual(htmlDark, htmlEditorial, "Dark vs editorial previews must differ");
for (const html of [html1Arg, htmlDark, htmlEditorial]) {
  assert.ok(html.includes("https://fonts.googleapis.com/css2?"));
  for (const cssVar of [
    "--ds-bg:",
    "--ds-surface:",
    "--ds-ink:",
    "--ds-muted:",
    "--ds-accent:",
    "--ds-on-accent:",
    "--ds-border:",
    "--ds-radius:",
    "--ds-font-display:",
    "--ds-font-body:",
  ]) {
    assert.ok(html.includes(cssVar), \`Missing CSS var \${cssVar}\`);
  }
  assert.ok(html.includes("Smile Studio Dental Clinic"));
  assert.ok(!html.includes(darkStyle.name), "Preview HTML must not render style template name");
  assert.ok(!html.includes(editorialStyle.name), "Preview HTML must not render style template name");
}
assert.ok(htmlDark.includes(darkStyle.tokens.bg));
assert.ok(htmlDark.includes(darkStyle.tokens.accent));
assert.ok(htmlEditorial.includes(editorialStyle.tokens.bg));

console.log(
  JSON.stringify({
    ok: true,
    seedCount: all.length,
    dentistDefaults: [...dentistDefaults],
    sampleDefaultLead01: d1.id,
    sampleDefaultLead02: getDefaultStyleForLead("lead-02", "Dentist").id,
  }),
);
`;

  fs.writeFileSync(path.join(tmpDir, "run-check.mjs"), runner, "utf8");
  const stdout = execFileSync(process.execPath, ["--experimental-strip-types", path.join(tmpDir, "run-check.mjs")], {
    encoding: "utf8",
  });
  console.log(stdout.trim());
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

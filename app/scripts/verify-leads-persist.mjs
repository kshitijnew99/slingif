import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "slingif-leads-persist-"));

try {
  for (const file of ["types.ts", "leads-store.ts"]) {
    const raw = fs.readFileSync(path.join(appDir, "lib", file), "utf8");
    const rewritten = raw.replace(/from\s+["']\.\/(types|leads-store)["']/g, 'from "./$1.ts"');
    fs.writeFileSync(path.join(tmpDir, file), rewritten, "utf8");
  }

  const runner = `
import assert from "node:assert/strict";
import {
  applyIncomingLeadsWithLimit,
  buildCompactWorkspaceState,
  computeDedupeKey,
  computeStableLeadId,
  isDemoLead,
  mergeLeadRecord,
  normalizeLegacyWorkspaceState,
} from "./leads-store.ts";

function makeLead(i, niche, city, opts = {}) {
  return {
    id: opts.id ?? \`live-\${String(i).padStart(2, "0")}\`,
    name: opts.name ?? \`\${niche} Biz \${i}\`,
    category: niche,
    address: opts.address ?? \`\${100 + i} Main St, \${city}\`,
    city,
    phone: opts.phone ?? \`+1-555-\${niche === "Restaurant" ? "100" : "200"}-\${String(i).padStart(4, "0")}\`,
    whatsapp: opts.phone ?? \`+1-555-\${niche === "Restaurant" ? "100" : "200"}-\${String(i).padStart(4, "0")}\`,
    website: opts.website,
    rating: opts.rating ?? 4.4,
    reviewsCount: opts.reviewsCount ?? 50 + i,
    lat: 40.7 + i * 0.001,
    lng: -74.0 + i * 0.001,
    placeId: opts.placeId,
    source: opts.source ?? "live",
  };
}

// 1. Deterministic IDs & dedupe keys
const rPlaceA = makeLead(1, "Restaurant", "New York", { placeId: "ChIJ_ABC123" });
const rPlaceB = makeLead(99, "Restaurant", "New York", { placeId: "chij_abc123", name: "Renamed Bistro" });
assert.equal(computeDedupeKey(rPlaceA), "place:chij_abc123");
assert.equal(computeStableLeadId(rPlaceA), computeStableLeadId(rPlaceB), "Same placeId must yield same stable ID");

const noPhoneA = makeLead(1, "Dentist", "Baldwin", { phone: "", website: "https://www.SmileBaldwin.com/" });
const noPhoneB = makeLead(1, "Dentist", "Baldwin", { phone: "", website: "http://smilebaldwin.com" });
assert.equal(computeDedupeKey(noPhoneA), computeDedupeKey(noPhoneB), "Website fallback must normalize cleanly");

// 2. Demo lead detection & ID preservation
const demoLead = { id: "lead-01", name: "Smile Studio", category: "Dentist", address: "Bandra", city: "Mumbai", lat: 19.06, lng: 72.83 };
assert.equal(isDemoLead(demoLead), true);
assert.equal(isDemoLead({ ...demoLead, source: "demo", id: "ld_custom" }), true);
assert.equal(computeStableLeadId(demoLead), "lead-01", "Seed demo IDs must stay untouched");
assert.equal(isDemoLead(rPlaceA), false);

// 3. Scrape 1: Restaurants NY 20 -> 20 unique IDs
const ny20 = Array.from({ length: 20 }, (_, i) => makeLead(i + 1, "Restaurant", "New York", { placeId: \`place-ny-\${i + 1}\` }));
const s1 = applyIncomingLeadsWithLimit({}, ny20, "run-ny-1", 500, "2026-12-01T10:00:00.000Z");
assert.equal(Object.keys(s1.leadsById).length, 20);
assert.equal(s1.stats.addedCount, 20);
assert.equal(s1.stats.updatedCount, 0);

// 4. Scrape 2: Dentists Baldwin 20 -> 40 combined, both niches present
const baldwin20 = Array.from({ length: 20 }, (_, i) => makeLead(i + 1, "Dentist", "Baldwin"));
const s2 = applyIncomingLeadsWithLimit(s1.leadsById, baldwin20, "run-baldwin-1", 500, "2026-12-01T11:00:00.000Z");
assert.equal(Object.keys(s2.leadsById).length, 40);
assert.equal(s2.stats.addedCount, 20);
const categories = new Set(Object.values(s2.leadsById).map((l) => l.category));
assert.ok(categories.has("Restaurant") && categories.has("Dentist"));

// 5. Re-scrape Restaurants NY 20 -> still 40, runIds.length === 2, earliest firstSeenAt & archived preserved
const firstKey = Object.keys(s1.leadsById)[0];
const seededState = {
  ...s2.leadsById,
  [firstKey]: { ...s2.leadsById[firstKey], email: "owner@example.com", archived: true },
};
const ny20Rescrape = ny20.map((l) => ({ ...l, rating: 4.9 }));
const s3 = applyIncomingLeadsWithLimit(seededState, ny20Rescrape, "run-ny-2", 500, "2026-12-02T10:00:00.000Z");
assert.equal(Object.keys(s3.leadsById).length, 40, "Re-scrape must not duplicate leads");
assert.equal(s3.stats.addedCount, 0);
assert.equal(s3.stats.updatedCount, 20);
for (const id of Object.keys(s1.leadsById)) {
  assert.equal(s3.leadsById[id].runIds.length, 2, "Re-scraped leads must record both runIds");
  assert.equal(s3.leadsById[id].firstSeenAt, "2026-12-01T10:00:00.000Z");
  assert.equal(s3.leadsById[id].lastSeenAt, "2026-12-02T10:00:00.000Z");
  assert.equal(s3.leadsById[id].rating, 4.9);
}
assert.equal(s3.leadsById[firstKey].email, "owner@example.com", "Thinner re-scrape must not wipe email");
assert.equal(s3.leadsById[firstKey].archived, true, "Re-scrape must preserve archived flag");

// 6. Demo leads never mix into saved_leads
const sDemo = applyIncomingLeadsWithLimit(s1.leadsById, [demoLead], "run-demo", 500, "2026-12-03T10:00:00.000Z");
assert.equal(Object.keys(sDemo.leadsById).length, 20);
assert.equal(sDemo.stats.addedCount, 0);

// 7. Free limit (25) blocks new leads past 25 without deleting oldest, while still updating matches
const extra10 = Array.from({ length: 10 }, (_, i) => makeLead(i + 1, "Salon", "Austin"));
const match2 = ny20.slice(0, 2).map((l) => ({ ...l, reviewsCount: 999 }));
const sLimit = applyIncomingLeadsWithLimit(s1.leadsById, [...match2, ...extra10], "run-limit", 25, "2026-12-04T10:00:00.000Z");
assert.equal(Object.keys(sLimit.leadsById).length, 25, "Free limit must cap active saved leads at 25");
assert.equal(sLimit.stats.addedCount, 5);
assert.equal(sLimit.stats.updatedCount, 2);
assert.equal(sLimit.stats.skippedForLimit, 5);
assert.ok(sLimit.stats.limitMessage && sLimit.stats.limitMessage.includes("25"));
assert.equal(sLimit.leadsById[firstKey].reviewsCount, 999, "Existing matched lead must still update at limit");

// 8. mergeLeadRecord preserves audit-less user fields & merges runIds uniquely
const merged = mergeLeadRecord(
  { ...rPlaceA, id: "ld_fixed", firstRunId: "run-1", runIds: ["run-1"], firstSeenAt: "2026-12-01T00:00:00.000Z", archived: false },
  { ...rPlaceB, rating: 4.8 },
  "run-2",
  "2026-12-05T00:00:00.000Z",
);
assert.equal(merged.id, "ld_fixed");
assert.deepEqual(merged.runIds, ["run-1", "run-2"]);
assert.equal(merged.firstRunId, "run-1");
assert.equal(merged.lastRunId, "run-2");
assert.equal(merged.name, "Renamed Bistro");

// 9. Legacy workspace_state normalization (ghost subset dropped + colliding live-* namespaced)
const dentistA = makeLead(1, "Dentist", "Boardman", { id: "live-01", name: "Boardman Dental", address: "10 Elm St" });
const dentistB = makeLead(2, "Dentist", "Boardman", { id: "live-02", name: "Valley Smiles", address: "20 Oak St" });
const restA = makeLead(1, "Restaurant", "New York", { id: "live-01", name: "Joe Pizza", address: "7 Carmine St" });
const legacyRaw = {
  niche: "Dentist",
  city: "Boardman",
  count: 20,
  platform: "lovable",
  selectedId: "live-01",
  selectedStyles: { "live-01": "minimal" },
  selectedArchetypes: { "live-01": "editorial" },
  meta: { "live-01": { status: "Contacted", demoUrl: "https://demo.example", demoBuilt: true, timeline: [] } },
  activity: [{ id: "a1", at: "2026-12-01T10:05:00.000Z", label: "Found leads", tone: "done" }],
  audits: { "live-01": { leadId: "live-01", pageSpeedScore: 0, hasWebsite: false, mobileFriendly: false, https: false, hasSchema: false, loadTimeMs: 0, gaps: ["No website"], biggestGap: "No website", estLostRevenuePerMonth: 50000 } },
  leads: [dentistA, dentistB],
  runs: [
    {
      id: "run-dentist-full",
      niche: "Dentist",
      city: "Boardman",
      date: "2026-12-01T10:05:00.000Z",
      leadCount: 2,
      leads: [dentistA, dentistB],
      audits: { "live-01": { leadId: "live-01", pageSpeedScore: 0, hasWebsite: false, mobileFriendly: false, https: false, hasSchema: false, loadTimeMs: 0, gaps: ["No website"], biggestGap: "No website", estLostRevenuePerMonth: 50000 } },
    },
    {
      id: "run-dentist-ghost",
      niche: "Dentist",
      city: "Boardman",
      date: "2026-12-01T10:04:00.000Z",
      leadCount: 1,
      leads: [dentistA],
      audits: {},
    },
    {
      id: "run-rest-old",
      niche: "Restaurant",
      city: "New York",
      date: "2026-11-30T09:00:00.000Z",
      leadCount: 1,
      leads: [restA],
      audits: { "live-01": { leadId: "live-01", pageSpeedScore: 60, hasWebsite: true, mobileFriendly: true, https: true, hasSchema: false, loadTimeMs: 2400, gaps: ["Slow"], biggestGap: "Slow", estLostRevenuePerMonth: 25000 } },
    },
  ],
};

const norm = normalizeLegacyWorkspaceState(legacyRaw);
assert.deepEqual(norm.droppedGhostRunIds, ["run-dentist-ghost"], "Partial ghost subset run within 10 min must be dropped");
assert.equal(norm.runs.length, 2);
assert.equal(norm.activeRunId, "run-dentist-full");
assert.ok(norm.leadsById["run-dentist-full:live-01"], "Colliding live-01 must be namespaced for Dentist run");
assert.ok(norm.leadsById["run-rest-old:live-01"], "Colliding live-01 must be namespaced for Restaurant run");
assert.ok(norm.leadsById["live-02"], "Non-colliding live-02 can keep its ID");
assert.equal(norm.selectedId, "run-dentist-full:live-01");
assert.equal(norm.selectedStyles["run-dentist-full:live-01"], "minimal");
assert.equal(norm.selectedArchetypes["run-dentist-full:live-01"], "editorial");
assert.equal(norm.meta["run-dentist-full:live-01"].status, "Contacted");
assert.equal(norm.activity.length, 1);
assert.equal(norm.auditsById["run-dentist-full:live-01"].estLostRevenuePerMonth, 50000);
assert.equal(norm.auditsById["run-rest-old:live-01"].estLostRevenuePerMonth, 25000);
assert.equal(Object.hasOwn(norm.runs[0], "leads"), false, "Normalized runs must only store leadIds[]");

// 10. buildCompactWorkspaceState strips duplicated runs[].leads & active arrays
const compact = buildCompactWorkspaceState(norm);
assert.equal(Object.hasOwn(compact, "leads"), false);
assert.equal(Object.hasOwn(compact, "audits"), false);
assert.equal(compact.runs[0].leadIds.length, 2);

console.log(JSON.stringify({
  ok: true,
  combinedAfterTwoRuns: Object.keys(s2.leadsById).length,
  afterRescrape: Object.keys(s3.leadsById).length,
  freeLimitTotal: Object.keys(sLimit.leadsById).length,
  droppedGhosts: norm.droppedGhostRunIds,
}));
`;

  const runnerPath = path.join(tmpDir, "run-check.mjs");
  fs.writeFileSync(runnerPath, runner, "utf8");
  const out = execFileSync(process.execPath, [runnerPath], { encoding: "utf8" });
  process.stdout.write(out);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

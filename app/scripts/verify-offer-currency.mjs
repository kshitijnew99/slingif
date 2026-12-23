import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "slingif-offer-check-"));

try {
  for (const file of ["types.ts", "currency.ts", "outreach.ts", "session.ts"]) {
    const raw = fs.readFileSync(path.join(appDir, "lib", file), "utf8");
    const rewritten = raw
      .replace(/from\s+["']\.\/(types|currency|outreach|session)["']/g, 'from "./$1.ts"')
      .replace(/from\s+["']@\/lib\/([^"']+)["']/g, 'from "./$1.ts"');
    fs.writeFileSync(path.join(tmpDir, file), rewritten, "utf8");
  }

  const runner = `
import assert from "node:assert/strict";
import { CURRENCY_OPTIONS, convertInrEstimate, formatLeadEstimate, formatMoney, formatOfferPrice, inferLeadCurrency } from "./currency.ts";
import { buildOutreach } from "./outreach.ts";
import { DEFAULT_PREFS } from "./session.ts";

assert.equal(DEFAULT_PREFS.offerPrice, 0, "DEFAULT_PREFS.offerPrice must be 0 (never 15000)");
assert.ok(CURRENCY_OPTIONS.length >= 11, "Expected at least 11 supported currencies");
for (const code of ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD", "BRL", "JPY", "KRW"]) {
  assert.ok(CURRENCY_OPTIONS.some((c) => c.code === code), \`Missing currency \${code}\`);
  assert.ok(formatMoney(1000, code).length > 0, \`Empty formatMoney for \${code}\`);
}

assert.equal(formatOfferPrice(500, "USD"), "$500");
assert.equal(formatOfferPrice(20000, "INR"), "₹20,000");
assert.equal(formatOfferPrice(0, "USD"), null);
assert.equal(formatOfferPrice(undefined, "INR"), null);

const lead = {
  id: "test-1",
  name: "1911 Restaurant",
  category: "Restaurant",
  address: "Connaught Place, New Delhi",
  city: "New Delhi",
  phone: "+91 98111 00000",
  whatsapp: "+91 98111 00000",
  email: "hello@example.com",
  rating: 4.5,
  reviewsCount: 180,
  lat: 28.63,
  lng: 77.22,
  audit: {
    leadId: "test-1",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: ["No website"],
    biggestGap: "No website for 180+ reviews.",
    estLostRevenuePerMonth: 102000,
  },
  score: 85,
  scoreBreakdown: { noOrBadSite: 40, reviewVolume: 15, rating: 10, recency: 5, reachable: 10, industryFit: 5 },
};

const usdEmail = buildOutreach(lead, "email", "english", { offerPrice: 500, offerCurrency: "USD" });
assert.ok(usdEmail.first.includes("$500"), "USD email must show $500");
// lead is New Delhi (+91), so follow-up monthly estimate stays in INR ₹1,02,000 rather than inflating to $102,000!
assert.ok(usdEmail.followUp.includes("₹1,02,000"), "Indian lead follow-up keeps INR estimate");
assert.ok(!usdEmail.first.includes("15,000") && !usdEmail.first.includes("₹"), "USD email offer must not leak INR");

const lucknowLead = { ...lead, name: "Lucknow Spice", city: "Lucknow", address: "Gomti Nagar, Lucknow", phone: "+91 522 400 0000" };
assert.equal(inferLeadCurrency(lucknowLead, "USD"), "INR");
assert.equal(formatLeadEstimate(262000, lucknowLead, "USD"), "₹2,62,000");

const nycLead = { ...lead, name: "REGULAR NYC", city: "new york", address: "New York, NY", phone: "(917) 261-2090", whatsapp: "(917) 261-2090" };
assert.equal(inferLeadCurrency(nycLead, "INR"), "USD");
const nycEst = formatLeadEstimate(366000, nycLead, "INR");
assert.equal(nycEst, "$4,300");
assert.ok(!nycEst.includes("366,000"), "Must convert INR base realistically instead of showing $366,000");
const nycOutreach = buildOutreach({ ...nycLead, audit: { ...lead.audit, estLostRevenuePerMonth: 366000 } }, "whatsapp", "english", { offerPrice: 500, offerCurrency: "USD" });
assert.ok(nycOutreach.followUp.includes("$4,300"), "NYC follow-up uses converted USD estimate");

assert.equal(inferLeadCurrency({ city: "London", phone: "+44 20 7946 0958" }, "USD"), "GBP");
assert.equal(convertInrEstimate(262000, "GBP"), 2400);

const blankEmail = buildOutreach(lead, "email", "english", { offerPrice: 0, offerCurrency: "USD" });
assert.ok(blankEmail.first.includes("one-time price"), "Blank offer email must use price-free one-time wording");
assert.ok(!/\\{\\{|₹15|15,000|\\$0|undefined/.test(blankEmail.first), "Blank offer must not leak placeholders or $0");

const blankHinglish = buildOutreach(lead, "email", "hinglish", { offerPrice: 0, offerCurrency: "INR" });
assert.ok(blankHinglish.first.includes("one-time price"), "Blank Hinglish email must use price-free wording");
assert.ok(!/15,000|₹15|\\{\\{|undefined/.test(blankHinglish.first), "Blank Hinglish must not leak ₹15,000");

const inr20k = buildOutreach(lead, "email", "hinglish", { offerPrice: 20000, offerCurrency: "INR" });
assert.ok(inr20k.first.includes("₹20,000"), "INR 20k email must show ₹20,000");

const waMsg = buildOutreach(lead, "whatsapp", "english", { offerPrice: 500, offerCurrency: "USD" });
assert.ok(!waMsg.first.includes("$500") && !waMsg.first.includes("15,000"), "WhatsApp first message stays price-free");

console.log(JSON.stringify({ ok: true, currencies: CURRENCY_OPTIONS.length, usd: "$500", inr20k: "₹20,000", blankSafe: true }));
`;

  const runnerPath = path.join(tmpDir, "run-check.mjs");
  fs.writeFileSync(runnerPath, runner, "utf8");
  const out = execFileSync(process.execPath, [runnerPath], { encoding: "utf8" });
  process.stdout.write(out);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

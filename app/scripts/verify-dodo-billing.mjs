import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "slingif-dodo-check-"));

try {
  for (const file of ["brand.ts", "pricing.ts", "entitlements.ts", "billing-webhook-handler.ts", "dodo.ts"]) {
    const raw = fs.readFileSync(path.join(appDir, "lib", file), "utf8");
    const rewritten = raw
      .replace(/from\s+["']@\/lib\/([^"']+)["']/g, 'from "./$1.ts"')
      .replace(/from\s+["']\.\/(brand|pricing|entitlements|billing-webhook-handler|dodo)["']/g, 'from "./$1.ts"');
    fs.writeFileSync(path.join(tmpDir, file), rewritten, "utf8");
  }

  const secretKeyBase64 = crypto.randomBytes(24).toString("base64");
  const testSecret = `whsec_${secretKeyBase64}`;

  const runner = `
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(${JSON.stringify(path.join(appDir, "package.json"))});
const { Webhook } = require("standardwebhooks");
import { PLAN_BY_ID, PLANS, ANNUAL_BADGE } from "./pricing.ts";
import { computeEntitlements } from "./entitlements.ts";
import { processDodoWebhookEvent } from "./billing-webhook-handler.ts";

// 1. Locked pricing config checks
assert.equal(PLANS.length, 3);
assert.equal(PLAN_BY_ID.free.monthlyUsd, 0);
assert.equal(PLAN_BY_ID.pro.monthlyUsd, 19);
assert.equal(PLAN_BY_ID.pro.yearlyUsd, 190);
assert.equal(PLAN_BY_ID.studio.monthlyUsd, 39);
assert.equal(PLAN_BY_ID.studio.yearlyUsd, 390);
assert.equal(ANNUAL_BADGE, "2 months free");
assert.equal(PLAN_BY_ID.studio.limits.launchVideo, true);
assert.equal(PLAN_BY_ID.pro.limits.launchVideo, false);
assert.ok(PLAN_BY_ID.studio.limits.liveScrapeRunsPerMonth > PLAN_BY_ID.pro.limits.liveScrapeRunsPerMonth);
assert.ok(PLAN_BY_ID.studio.limits.maxSavedLeads > PLAN_BY_ID.pro.limits.maxSavedLeads);
assert.ok(PLAN_BY_ID.studio.limits.maxLeadsPerRun > PLAN_BY_ID.pro.limits.maxLeadsPerRun);
assert.match(PLAN_BY_ID.studio.limits.supportTier, /priority/i);

// 2. Signature verification (valid, tampered, wrong secret, stale timestamp)
const secret = ${JSON.stringify(testSecret)};
const wh = new Webhook(secret);
const now = new Date();
const validBody = JSON.stringify({ type: "subscription.active", timestamp: now.toISOString(), data: { subscription_id: "sub_1" } });
const validSig = wh.sign("msg_1", now, validBody);
const verified = wh.verify(validBody, {
  "webhook-id": "msg_1",
  "webhook-signature": validSig,
  "webhook-timestamp": String(Math.floor(now.getTime() / 1000)),
});
assert.equal(verified.type, "subscription.active");

assert.throws(() => wh.verify(validBody + " ", {
  "webhook-id": "msg_1",
  "webhook-signature": validSig,
  "webhook-timestamp": String(Math.floor(now.getTime() / 1000)),
}), "Tampered body must be rejected");

assert.throws(() => wh.verify(validBody, {
  "webhook-id": "msg_1",
  "webhook-signature": "v1,invalid",
  "webhook-timestamp": String(Math.floor(now.getTime() / 1000)),
}), "Invalid signature must be rejected");

const oldTs = Math.floor(now.getTime() / 1000) - 60 * 60;
const oldSig = wh.sign("msg_old", new Date(oldTs * 1000), validBody);
assert.throws(() => wh.verify(validBody, {
  "webhook-id": "msg_old",
  "webhook-signature": oldSig,
  "webhook-timestamp": String(oldTs),
}), "Stale timestamp (replay) must be rejected");

// 3. In-memory idempotent webhook + entitlement lifecycle
const seenEvents = new Set();
const records = new Map();
const store = {
  async claimEvent(id) {
    if (seenEvents.has(id)) return false;
    seenEvents.add(id);
    return true;
  },
  async getByUserId(u) { return records.get(u) ?? null; },
  async getBySubscriptionId(sid) {
    for (const r of records.values()) if (r.dodoSubscriptionId === sid) return r;
    return null;
  },
  async getByCustomerId(cid) {
    for (const r of records.values()) if (r.dodoCustomerId === cid) return r;
    return null;
  },
  async upsert(rec) { records.set(rec.clerkUserId, rec); return rec; },
};

// Free user before webhook
const freeEnt = computeEntitlements(null);
assert.equal(freeEnt.isPro, false);
assert.equal(freeEnt.isStudio, false);
assert.equal(freeEnt.limits.liveScrapeRunsPerMonth, 0);

// First-time checkout failure MUST NOT grant grace-period Pro access
await processDodoWebhookEvent("evt_first_fail", {
  type: "payment.failed",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_failed_new",
    customer_id: "cus_failed_new",
    metadata: { userId: "user_never_paid", workspaceId: "user_never_paid", plan: "pro", interval: "month" },
  },
}, store);
const neverPaidAfterFail = computeEntitlements(records.get("user_never_paid"));
assert.equal(neverPaidAfterFail.plan, "free", "First-payment failure must stay on free");
assert.equal(neverPaidAfterFail.isPro, false, "First-payment failure must not grant Pro");
assert.equal(neverPaidAfterFail.inGracePeriod, false, "First-payment failure must not start grace period");
assert.equal(records.get("user_never_paid").status, "failed", "DB record should store failed status");
assert.equal(neverPaidAfterFail.status, "free", "Never-paid user entitlement stays free");

await processDodoWebhookEvent("evt_first_on_hold", {
  type: "subscription.on_hold",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_failed_new",
    metadata: { userId: "user_never_paid", plan: "pro", interval: "month" },
  },
}, store);
assert.equal(computeEntitlements(records.get("user_never_paid")).isPro, false, "on_hold without prior active sub must stay free");

// Checkout -> webhook subscription.active (Pro monthly)
const futurePeriod = new Date(Date.now() + 30 * 86400_000).toISOString();
const r1 = await processDodoWebhookEvent("evt_1", {
  type: "subscription.active",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    customer_id: "cus_1",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_1", workspaceId: "user_1", plan: "pro", interval: "month" },
  },
}, store);
assert.equal(r1.duplicate, false);
assert.equal(r1.handled, true);
assert.equal(computeEntitlements(records.get("user_1")).isPro, true);
assert.equal(computeEntitlements(records.get("user_1")).isStudio, false);

// Duplicate webhook -> ignored safely
const r1Dup = await processDodoWebhookEvent("evt_1", {
  type: "subscription.active",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    metadata: { userId: "user_1", plan: "studio", interval: "year" },
  },
}, store);
assert.equal(r1Dup.duplicate, true);
assert.equal(computeEntitlements(records.get("user_1")).plan, "pro", "Duplicate must not mutate state");

// Upgrade to Studio yearly
await processDodoWebhookEvent("evt_2", {
  type: "subscription.plan_changed",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    next_billing_date: new Date(Date.now() + 365 * 86400_000).toISOString(),
    metadata: { userId: "user_1", plan: "studio", interval: "year" },
  },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).isStudio, true);
assert.equal(computeEntitlements(records.get("user_1")).limits.launchVideo, true);

// Failed payment -> grace period warning, keeps access inside grace, revokes after grace
const graceEnd = new Date(Date.now() + 3 * 86400_000).toISOString();
await processDodoWebhookEvent("evt_3", {
  type: "subscription.past_due",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    past_due_ends_at: graceEnd,
  },
}, store);
const duringGrace = computeEntitlements(records.get("user_1"));
assert.equal(duringGrace.inGracePeriod, true);
assert.equal(duringGrace.isStudio, true);
assert.ok(duringGrace.billingWarning && duringGrace.billingWarning.length > 0);
const afterGrace = computeEntitlements(records.get("user_1"), Date.now() + 10 * 86400_000);
assert.equal(afterGrace.isPro, false);
assert.equal(afterGrace.plan, "free");

// Cancel -> keeps access until exact period end, then reverts to free
await processDodoWebhookEvent("evt_4", {
  type: "subscription.cancelled",
  timestamp: new Date().toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    next_billing_date: futurePeriod,
    cancel_at_next_billing_date: true,
  },
}, store);
const cancelledNow = computeEntitlements(records.get("user_1"));
assert.equal(cancelledNow.cancelAtPeriodEnd, true);
assert.equal(cancelledNow.isStudio, true, "Cancelled stays active until period end");
const cancelledLater = computeEntitlements(records.get("user_1"), Date.parse(futurePeriod) + 1000);
assert.equal(cancelledLater.plan, "free", "Cancelled drops to free after period end");

// Refund -> revokes immediately
await processDodoWebhookEvent("evt_5", {
  type: "refund.succeeded",
  timestamp: new Date().toISOString(),
  data: { subscription_id: "sub_pro_1" },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).plan, "free");

// Dispute lost -> stays revoked; dispute won -> restored if period valid
await processDodoWebhookEvent("evt_6", {
  type: "dispute.won",
  timestamp: new Date().toISOString(),
  data: { subscription_id: "sub_pro_1", next_billing_date: futurePeriod },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).isStudio, true);
await processDodoWebhookEvent("evt_7", {
  type: "dispute.lost",
  timestamp: new Date().toISOString(),
  data: { subscription_id: "sub_pro_1" },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).plan, "free");

console.log(JSON.stringify({
  ok: true,
  plans: PLANS.map((p) => ({ id: p.id, monthly: p.monthlyUsd, yearly: p.yearlyUsd })),
  signatureChecks: "valid/tampered/invalid/replay passed",
  lifecycleChecks: "free/active/duplicate/plan_changed/grace/cancelled/refund/dispute passed",
}));
`;

  const runnerPath = path.join(tmpDir, "run-dodo-check.mjs");
  fs.writeFileSync(runnerPath, runner, "utf8");
  const out = execFileSync(process.execPath, [runnerPath], { encoding: "utf8" });
  process.stdout.write(out);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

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
  const dodoRewritten = raw =>
    raw
      .replace(/from\s+["']@\/lib\/([^"']+)["']/g, 'from "./$1.ts"')
      .replace(/from\s+["']\.\/(brand|pricing|entitlements|billing-webhook-handler|dodo)["']/g, 'from "./$1.ts"');

  for (const file of ["brand.ts", "pricing.ts", "entitlements.ts", "billing-webhook-handler.ts", "dodo.ts"]) {
    const raw = fs.readFileSync(path.join(appDir, "lib", file), "utf8");
    let rewritten = dodoRewritten(raw);
    if (file === "dodo.ts") {
      rewritten = `import { createRequire } from "node:module";\nconst __req = createRequire(${JSON.stringify(path.join(appDir, "package.json"))});\n` +
        rewritten
          .replace('import DodoPayments from "dodopayments";', 'const DodoPayments = __req("dodopayments").default ?? __req("dodopayments");')
          .replace('import { Webhook } from "standardwebhooks";', 'const { Webhook } = __req("standardwebhooks");');
    }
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
import { getRequestOrigin } from "./dodo.ts";

// Configure test Dodo product IDs for trusted product -> plan resolution
process.env.DODO_PRO_MONTHLY_PRODUCT_ID = "prod_pro_mo";
process.env.DODO_PRO_YEARLY_PRODUCT_ID = "prod_pro_yr";
process.env.DODO_STUDIO_MONTHLY_PRODUCT_ID = "prod_studio_mo";
process.env.DODO_STUDIO_YEARLY_PRODUCT_ID = "prod_studio_yr";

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
  async unclaimEvent(id) {
    seenEvents.delete(id);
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
  async upsert(rec) {
    const prev = records.get(rec.clerkUserId);
    if (prev?.lastEventAt && (!rec.lastEventAt || Date.parse(rec.lastEventAt) < Date.parse(prev.lastEventAt))) {
      return prev;
    }
    records.set(rec.clerkUserId, rec);
    return rec;
  },
};

// Free user before webhook
const freeEnt = computeEntitlements(null);
assert.equal(freeEnt.isPro, false);
assert.equal(freeEnt.isStudio, false);
assert.equal(freeEnt.limits.liveScrapeRunsPerMonth, 4);
assert.equal(freeEnt.limits.maxLeadsPerRun, 25);
assert.equal(freeEnt.limits.maxSavedLeads, 100);
assert.equal(freeEnt.limits.maxSavedRuns, 4);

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
const baseTime = Date.now();
const futurePeriod = new Date(baseTime + 30 * 86400_000).toISOString();
const r1 = await processDodoWebhookEvent("evt_1", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 1000).toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    customer_id: "cus_1",
    product_id: "prod_pro_mo",
    next_billing_date: futurePeriod,
    invoice_url: "https://invoices.dodopayments.com/inv_1",
    metadata: { userId: "user_1", workspaceId: "user_1", plan: "pro", interval: "month" },
  },
}, store);
assert.equal(r1.duplicate, false);
assert.equal(r1.handled, true);
assert.equal(computeEntitlements(records.get("user_1")).isPro, true);
assert.equal(computeEntitlements(records.get("user_1")).isStudio, false);
assert.equal(records.get("user_1").lastInvoiceUrl, "https://invoices.dodopayments.com/inv_1");

// Duplicate webhook -> ignored safely
const r1Dup = await processDodoWebhookEvent("evt_1", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 2000).toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    product_id: "prod_studio_yr",
    metadata: { userId: "user_1", plan: "studio", interval: "year" },
  },
}, store);
assert.equal(r1Dup.duplicate, true);
assert.equal(computeEntitlements(records.get("user_1")).plan, "pro", "Duplicate must not mutate state");

// Upgrade to Studio yearly
await processDodoWebhookEvent("evt_2", {
  type: "subscription.plan_changed",
  timestamp: new Date(baseTime + 3000).toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    product_id: "prod_studio_yr",
    next_billing_date: new Date(baseTime + 365 * 86400_000).toISOString(),
    metadata: { userId: "user_1", plan: "studio", interval: "year" },
  },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).isStudio, true);
assert.equal(computeEntitlements(records.get("user_1")).limits.launchVideo, true);

// Failed payment -> grace period warning, keeps access inside grace, revokes after grace
const graceEnd = new Date(baseTime + 3 * 86400_000).toISOString();
await processDodoWebhookEvent("evt_3", {
  type: "subscription.past_due",
  timestamp: new Date(baseTime + 4000).toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    past_due_ends_at: graceEnd,
  },
}, store);
const duringGrace = computeEntitlements(records.get("user_1"), baseTime + 4000);
assert.equal(duringGrace.inGracePeriod, true);
assert.equal(duringGrace.isStudio, true);
assert.ok(duringGrace.billingWarning && duringGrace.billingWarning.length > 0);
const afterGrace = computeEntitlements(records.get("user_1"), baseTime + 10 * 86400_000);
assert.equal(afterGrace.isPro, false);
assert.equal(afterGrace.plan, "free");

// Cancel -> keeps access until exact period end, then reverts to free
await processDodoWebhookEvent("evt_4", {
  type: "subscription.cancelled",
  timestamp: new Date(baseTime + 5000).toISOString(),
  data: {
    subscription_id: "sub_pro_1",
    next_billing_date: futurePeriod,
    cancel_at_next_billing_date: true,
  },
}, store);
const cancelledNow = computeEntitlements(records.get("user_1"), baseTime + 5000);
assert.equal(cancelledNow.cancelAtPeriodEnd, true);
assert.equal(cancelledNow.isStudio, true, "Cancelled stays active until period end");
const cancelledLater = computeEntitlements(records.get("user_1"), Date.parse(futurePeriod) + 1000);
assert.equal(cancelledLater.plan, "free", "Cancelled drops to free after period end");

// Refund -> revokes immediately
await processDodoWebhookEvent("evt_5", {
  type: "refund.succeeded",
  timestamp: new Date(baseTime + 6000).toISOString(),
  data: { subscription_id: "sub_pro_1" },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).plan, "free");

// Dispute lost -> stays revoked; dispute won -> restored if period valid
await processDodoWebhookEvent("evt_6", {
  type: "dispute.won",
  timestamp: new Date(baseTime + 7000).toISOString(),
  data: { subscription_id: "sub_pro_1", next_billing_date: futurePeriod },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).isStudio, true);
await processDodoWebhookEvent("evt_7", {
  type: "dispute.lost",
  timestamp: new Date(baseTime + 8000).toISOString(),
  data: { subscription_id: "sub_pro_1" },
}, store);
assert.equal(computeEntitlements(records.get("user_1")).plan, "free");

// 4. Security regressions
// 4a. Unknown product_id fails closed even when metadata.plan claims studio
await processDodoWebhookEvent("evt_unknown_prod", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 9000).toISOString(),
  data: {
    subscription_id: "sub_attacker",
    product_id: "prod_unknown_evil",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_attacker", plan: "studio", interval: "year" },
  },
}, store);
assert.equal(records.get("user_attacker").plan, "free", "Unknown product_id must fail closed to free");
assert.equal(computeEntitlements(records.get("user_attacker")).isPro, false);

// 4b. Missing product_id with forged metadata.plan fails closed on new user
await processDodoWebhookEvent("evt_missing_prod", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 9100).toISOString(),
  data: {
    subscription_id: "sub_attacker_2",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_attacker_2", plan: "studio", interval: "year" },
  },
}, store);
assert.equal(records.get("user_attacker_2").plan, "free", "Missing product_id must not fall back to metadata.plan");

// 4c. Stale last_event_at is ignored cleanly
await processDodoWebhookEvent("evt_stale_revive", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 1000).toISOString(), // older than evt_7 (+8000)
  data: {
    subscription_id: "sub_pro_1",
    product_id: "prod_studio_yr",
    next_billing_date: futurePeriod,
  },
}, store);
assert.equal(records.get("user_1").status, "refunded", "Stale event must not overwrite newer state");

// 4d. payment.succeeded must NOT revive refunded, disputed, or expired terminal states
await processDodoWebhookEvent("evt_pay_after_refund", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 10_000).toISOString(),
  data: { subscription_id: "sub_pro_1", product_id: "prod_studio_yr" },
}, store);
assert.equal(records.get("user_1").status, "refunded", "payment.succeeded must not revive refunded");

await processDodoWebhookEvent("evt_dispute_open", {
  type: "dispute.opened",
  timestamp: new Date(baseTime + 11_000).toISOString(),
  data: { subscription_id: "sub_pro_1" },
}, store);
await processDodoWebhookEvent("evt_pay_after_dispute", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 12_000).toISOString(),
  data: { subscription_id: "sub_pro_1", product_id: "prod_studio_yr" },
}, store);
assert.equal(records.get("user_1").status, "disputed", "payment.succeeded must not revive disputed");

await processDodoWebhookEvent("evt_expired", {
  type: "subscription.expired",
  timestamp: new Date(baseTime + 13_000).toISOString(),
  data: { subscription_id: "sub_pro_1" },
}, store);
await processDodoWebhookEvent("evt_pay_after_expired", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 14_000).toISOString(),
  data: { subscription_id: "sub_pro_1", product_id: "prod_studio_yr" },
}, store);
assert.equal(records.get("user_1").status, "expired", "payment.succeeded must not revive expired");

// 4e. Mismatched subscription_id via metadata.userId must NOT overwrite a live/active subscription
await processDodoWebhookEvent("evt_live_seed", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 14_500).toISOString(),
  data: {
    subscription_id: "sub_live",
    customer_id: "cus_live",
    product_id: "prod_pro_mo",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_live" },
  },
}, store);
for (const [eid, etype] of [
  ["evt_mismatch_pay_fail", "payment.failed"],
  ["evt_mismatch_sub_fail", "subscription.failed"],
  ["evt_mismatch_sub_active", "subscription.active"],
]) {
  const mismatchRes = await processDodoWebhookEvent(eid, {
    type: etype,
    timestamp: new Date(baseTime + 15_000).toISOString(),
    data: {
      subscription_id: "sub_other",
      product_id: "prod_studio_yr",
      next_billing_date: futurePeriod,
      metadata: { userId: "user_live" },
    },
  }, store);
  assert.equal(mismatchRes.handled, false, etype + " on mismatched sub must be blocked");
  assert.equal(mismatchRes.reason, "subscription_mismatch");
  assert.equal(records.get("user_live").dodoSubscriptionId, "sub_live", "Mismatched " + etype + " must not overwrite live sub");
  assert.equal(records.get("user_live").status, "active", "Mismatched " + etype + " must preserve live status");
  assert.equal(records.get("user_live").plan, "pro", "Mismatched " + etype + " must preserve live plan");
}

// 4e-reg. Replaceable rows (failed / expired / refunded / cancelled) MUST upgrade cleanly on a new subscription_id
// 4e-reg-1: failed sub_old_failed -> subscription.active sub_new_studio (Studio Monthly)
records.set("user_failed_upgrade", {
  clerkUserId: "user_failed_upgrade",
  workspaceId: "user_failed_upgrade",
  dodoCustomerId: "cus_failed_up",
  dodoSubscriptionId: "sub_old_failed",
  plan: "free",
  billingInterval: "month",
  status: "failed",
  currentPeriodEnd: new Date(baseTime - 2 * 86400_000).toISOString(),
  pastDueEndsAt: null,
  cancelAtPeriodEnd: false,
  lastEventId: "evt_old_fail",
  lastEventAt: new Date(baseTime - 2 * 86400_000).toISOString(),
  lastInvoiceUrl: "https://test.dodopayments.com/old-inv",
});
const upgradeFromFailed = await processDodoWebhookEvent("evt_failed_to_studio", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 15_100).toISOString(),
  data: {
    subscription_id: "sub_new_studio",
    customer_id: "cus_failed_up",
    product_id: "prod_studio_mo",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_failed_upgrade", plan: "studio", interval: "month" },
  },
}, store);
assert.equal(upgradeFromFailed.handled, true);
assert.equal(records.get("user_failed_upgrade").dodoSubscriptionId, "sub_new_studio");
assert.equal(records.get("user_failed_upgrade").plan, "studio");
assert.equal(records.get("user_failed_upgrade").billingInterval, "month");
assert.equal(records.get("user_failed_upgrade").status, "active");
assert.equal(records.get("user_failed_upgrade").lastInvoiceUrl, null, "Old receipt URL must not leak onto new subscription");
assert.equal(computeEntitlements(records.get("user_failed_upgrade")).isStudio, true);

// 4e-reg-2: failed sub_old_failed -> payment.succeeded (before & after subscription.active) keeps studio / active
records.set("user_pay_first", {
  clerkUserId: "user_pay_first",
  workspaceId: "user_pay_first",
  dodoCustomerId: "cus_pf",
  dodoSubscriptionId: "sub_old_failed",
  plan: "free",
  billingInterval: "month",
  status: "failed",
  currentPeriodEnd: new Date(baseTime - 86400_000).toISOString(),
  pastDueEndsAt: null,
  cancelAtPeriodEnd: false,
  lastEventId: "evt_pf_old",
  lastEventAt: new Date(baseTime - 86400_000).toISOString(),
  lastInvoiceUrl: null,
});
// payment.succeeded without product_id for a new sub must unclaim and wait for subscription.active
const pfNoProd = await processDodoWebhookEvent("evt_pf_no_prod", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 15_200).toISOString(),
  data: {
    subscription_id: "sub_new_studio_pf",
    customer_id: "cus_pf",
    invoice_url: "https://test.dodopayments.com/inv_pf",
    metadata: { userId: "user_pay_first" },
  },
}, store);
assert.equal(pfNoProd.handled, false);
assert.equal(seenEvents.has("evt_pf_no_prod"), false, "payment.succeeded without product on new sub must unclaim");
// payment.succeeded WITH product_id before subscription.active activates studio / active
const pfWithProd = await processDodoWebhookEvent("evt_pf_with_prod", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 15_250).toISOString(),
  data: {
    subscription_id: "sub_new_studio_pf",
    customer_id: "cus_pf",
    product_id: "prod_studio_mo",
    next_billing_date: futurePeriod,
    invoice_url: "https://test.dodopayments.com/inv_pf",
    metadata: { userId: "user_pay_first" },
  },
}, store);
assert.equal(pfWithProd.handled, true);
assert.equal(records.get("user_pay_first").plan, "studio");
assert.equal(records.get("user_pay_first").status, "active");
// followed by subscription.active
await processDodoWebhookEvent("evt_pf_active_after", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 15_300).toISOString(),
  data: {
    subscription_id: "sub_new_studio_pf",
    customer_id: "cus_pf",
    product_id: "prod_studio_mo",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_pay_first" },
  },
}, store);
assert.equal(records.get("user_pay_first").plan, "studio");
assert.equal(records.get("user_pay_first").status, "active");
assert.equal(records.get("user_pay_first").lastInvoiceUrl, "https://test.dodopayments.com/inv_pf");
// preceded by subscription.active -> retry evt_pf_no_prod now attaches invoice & preserves studio/active
const pfRetry = await processDodoWebhookEvent("evt_pf_no_prod", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 15_350).toISOString(),
  data: {
    subscription_id: "sub_new_studio_pf",
    customer_id: "cus_pf",
    invoice_url: "https://test.dodopayments.com/inv_pf_2",
    metadata: { userId: "user_pay_first" },
  },
}, store);
assert.equal(pfRetry.handled, true);
assert.equal(records.get("user_pay_first").plan, "studio");
assert.equal(records.get("user_pay_first").status, "active");
assert.equal(records.get("user_pay_first").lastInvoiceUrl, "https://test.dodopayments.com/inv_pf_2");

// 4e-reg-3: expired / refunded / cancelled sub_old -> subscription.active sub_new_studio upgrades cleanly
for (const oldStatus of ["expired", "refunded", "cancelled"]) {
  const uid = "user_replace_" + oldStatus;
  records.set(uid, {
    clerkUserId: uid,
    workspaceId: uid,
    dodoCustomerId: "cus_" + oldStatus,
    dodoSubscriptionId: "sub_old_" + oldStatus,
    plan: "pro",
    billingInterval: "month",
    status: oldStatus,
    currentPeriodEnd: futurePeriod,
    pastDueEndsAt: null,
    cancelAtPeriodEnd: oldStatus === "cancelled",
    lastEventId: "evt_old_" + oldStatus,
    lastEventAt: new Date(baseTime).toISOString(),
    lastInvoiceUrl: "https://test.dodopayments.com/old_" + oldStatus,
  });
  // Unrelated failure must NOT overwrite cancelled / expired / refunded
  const failRes = await processDodoWebhookEvent("evt_fail_other_" + oldStatus, {
    type: "payment.failed",
    timestamp: new Date(baseTime + 15_400).toISOString(),
    data: { subscription_id: "sub_stray_fail_" + oldStatus, metadata: { userId: uid } },
  }, store);
  assert.equal(failRes.handled, false, "Stray failure must not overwrite " + oldStatus);
  assert.equal(failRes.reason, "subscription_mismatch");
  assert.equal(records.get(uid).status, oldStatus);

  const actRes = await processDodoWebhookEvent("evt_act_new_" + oldStatus, {
    type: "subscription.active",
    timestamp: new Date(baseTime + 15_500).toISOString(),
    data: {
      subscription_id: "sub_new_studio_" + oldStatus,
      customer_id: "cus_" + oldStatus,
      product_id: "prod_studio_mo",
      next_billing_date: futurePeriod,
      metadata: { userId: uid },
    },
  }, store);
  assert.equal(actRes.handled, true, oldStatus + " must allow new subscription.active");
  assert.equal(records.get(uid).dodoSubscriptionId, "sub_new_studio_" + oldStatus);
  assert.equal(records.get(uid).plan, "studio");
  assert.equal(records.get(uid).billingInterval, "month");
  assert.equal(records.get(uid).status, "active");
  assert.equal(records.get(uid).cancelAtPeriodEnd, false);
  assert.equal(computeEntitlements(records.get(uid)).isStudio, true);
}

// 4e-reg-4: Exact Dec 25 replay (Dec 23 failed sub_old_pro -> 17:59 failed sub_attempt_1 -> 18:03 Studio Monthly sub_attempt_2)
records.set("user_dec25", {
  clerkUserId: "user_dec25",
  workspaceId: "user_dec25",
  dodoCustomerId: "cus_dec25",
  dodoSubscriptionId: "sub_old_pro",
  plan: "free",
  billingInterval: "month",
  status: "failed",
  currentPeriodEnd: "2026-12-23T21:49:39.003Z",
  pastDueEndsAt: null,
  cancelAtPeriodEnd: false,
  lastEventId: "msg_dec23_fail",
  lastEventAt: "2026-12-23T21:49:40.306Z",
  lastInvoiceUrl: "https://test.dodopayments.com/dec23_inv",
});
const dec25Seq = [
  ["msg_dec25_1", "subscription.updated", "2026-12-25T17:59:45.489Z", { subscription_id: "sub_attempt_1", customer_id: "cus_dec25", product_id: "prod_studio_mo", status: "failed" }],
  ["msg_dec25_2", "payment.failed", "2026-12-25T17:59:45.600Z", { subscription_id: "sub_attempt_1", customer_id: "cus_dec25", product_id: "prod_studio_mo" }],
  ["msg_dec25_3", "subscription.failed", "2026-12-25T17:59:45.764Z", { subscription_id: "sub_attempt_1", customer_id: "cus_dec25", product_id: "prod_studio_mo" }],
  ["msg_dec25_4", "subscription.active", "2026-12-25T18:03:53.965Z", { subscription_id: "sub_attempt_2", customer_id: "cus_dec25", product_id: "prod_studio_mo", next_billing_date: "2027-01-25T18:03:27.000Z" }],
  ["msg_dec25_5", "subscription.renewed", "2026-12-25T18:03:54.100Z", { subscription_id: "sub_attempt_2", customer_id: "cus_dec25", product_id: "prod_studio_mo", next_billing_date: "2027-01-25T18:03:27.000Z" }],
  ["msg_dec25_6", "subscription.updated", "2026-12-25T18:03:54.300Z", { subscription_id: "sub_attempt_2", customer_id: "cus_dec25", product_id: "prod_studio_mo", status: "active", next_billing_date: "2027-01-25T18:03:27.000Z" }],
  ["msg_dec25_7", "payment.succeeded", "2026-12-25T18:03:54.764Z", { subscription_id: "sub_attempt_2", customer_id: "cus_dec25", invoice_url: "https://test.dodopayments.com/dec25_inv" }],
];
for (const [eid, etype, ts, d] of dec25Seq) {
  const res = await processDodoWebhookEvent(eid, {
    type: etype,
    timestamp: ts,
    data: { ...d, metadata: { userId: "user_dec25", workspaceId: "user_dec25", plan: "studio", interval: "month" } },
  }, store);
  assert.equal(res.handled, true, eid + " (" + etype + ") must be handled");
}
const dec25Final = records.get("user_dec25");
assert.equal(dec25Final.plan, "studio");
assert.equal(dec25Final.billingInterval, "month");
assert.equal(dec25Final.status, "active");
assert.equal(dec25Final.dodoSubscriptionId, "sub_attempt_2");
assert.equal(dec25Final.lastInvoiceUrl, "https://test.dodopayments.com/dec25_inv");
assert.equal(computeEntitlements(dec25Final, Date.parse("2026-12-25T18:05:00.000Z")).isStudio, true);

// 4e-reg-5: Out-of-order subscription.updated (active, no next_billing_date, newer ts) before older subscription.active
records.set("user_case_c2", {
  clerkUserId: "user_case_c2",
  workspaceId: "user_case_c2",
  dodoCustomerId: "cus_c2",
  dodoSubscriptionId: "sub_c2_old",
  plan: "free",
  billingInterval: "month",
  status: "failed",
  currentPeriodEnd: "2026-12-23T21:49:39.003Z",
  pastDueEndsAt: null,
  cancelAtPeriodEnd: false,
  lastEventId: "msg_c2_old",
  lastEventAt: "2026-12-23T21:49:40.306Z",
  lastInvoiceUrl: null,
});
const c2Upd = await processDodoWebhookEvent("msg_c2_upd", {
  type: "subscription.updated",
  timestamp: "2026-12-25T18:03:54.300Z",
  data: { subscription_id: "sub_c2_new", customer_id: "cus_c2", product_id: "prod_studio_mo", status: "active", metadata: { userId: "user_case_c2" } },
}, store);
assert.equal(c2Upd.handled, false);
assert.equal(c2Upd.reason, "missing_period_for_new_subscription");
assert.equal(seenEvents.has("msg_c2_upd"), false, "subscription.updated without next_billing_date on new sub must unclaim");
const c2Pay = await processDodoWebhookEvent("msg_c2_pay", {
  type: "payment.succeeded",
  timestamp: "2026-12-25T18:03:54.764Z",
  data: { subscription_id: "sub_c2_new", customer_id: "cus_c2", product_id: "prod_studio_mo", metadata: { userId: "user_case_c2" } },
}, store);
assert.equal(c2Pay.handled, false);
assert.equal(c2Pay.reason, "missing_period_for_new_subscription");
assert.equal(seenEvents.has("msg_c2_pay"), false, "payment.succeeded without next_billing_date on new sub must unclaim");
const c2Act = await processDodoWebhookEvent("msg_c2_act", {
  type: "subscription.active",
  timestamp: "2026-12-25T18:03:53.965Z",
  data: { subscription_id: "sub_c2_new", customer_id: "cus_c2", product_id: "prod_studio_mo", next_billing_date: "2027-01-25T18:03:27.000Z", metadata: { userId: "user_case_c2" } },
}, store);
assert.equal(c2Act.handled, true);
assert.equal(computeEntitlements(records.get("user_case_c2"), Date.parse("2026-12-25T18:05:00.000Z")).isStudio, true);

// 4f. subscription.updated rejects invalid status values
await processDodoWebhookEvent("evt_invalid_status", {
  type: "subscription.updated",
  timestamp: new Date(baseTime + 16_000).toISOString(),
  data: { subscription_id: "sub_pro_1", status: "bogus_status" },
}, store);
assert.equal(records.get("user_1").status, "expired", "Invalid status must be ignored");

// 4g. Failed upsert unclaims event so retry succeeds
let failNextUpsert = true;
const flakyStore = {
  ...store,
  async upsert(rec) {
    if (failNextUpsert) {
      failNextUpsert = false;
      throw new Error("Simulated transient DB failure");
    }
    return store.upsert(rec);
  },
};
await assert.rejects(
  () => processDodoWebhookEvent("evt_retry_ok", {
    type: "subscription.active",
    timestamp: new Date(baseTime + 17_000).toISOString(),
    data: {
      subscription_id: "sub_retry_1",
      product_id: "prod_pro_mo",
      next_billing_date: futurePeriod,
      metadata: { userId: "user_retry_1" },
    },
  }, flakyStore),
  /Simulated transient DB failure/,
);
assert.equal(seenEvents.has("evt_retry_ok"), false, "Failed upsert must unclaim event ID");
const retryRes = await processDodoWebhookEvent("evt_retry_ok", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 17_000).toISOString(),
  data: {
    subscription_id: "sub_retry_1",
    product_id: "prod_pro_mo",
    next_billing_date: futurePeriod,
    metadata: { userId: "user_retry_1" },
  },
}, flakyStore);
assert.equal(retryRes.handled, true);
assert.equal(retryRes.duplicate, false);
assert.equal(computeEntitlements(records.get("user_retry_1")).isPro, true);

// 4h. Unresolved subscription/payment event unclaims for retry
const orphanRes = await processDodoWebhookEvent("evt_orphan", {
  type: "payment.succeeded",
  timestamp: new Date(baseTime + 18_000).toISOString(),
  data: { subscription_id: "sub_not_yet_seen", product_id: "prod_pro_mo" },
}, store);
assert.equal(orphanRes.handled, false);
assert.equal(seenEvents.has("evt_orphan"), false, "Unresolved payment event must unclaim for retry");

// 4i. lastInvoiceUrl must be https:// (reject http:// and javascript:)
await processDodoWebhookEvent("evt_bad_invoice_js", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 19_000).toISOString(),
  data: {
    subscription_id: "sub_inv_js",
    product_id: "prod_pro_mo",
    next_billing_date: futurePeriod,
    invoice_url: "javascript:alert(1)",
    metadata: { userId: "user_inv_js" },
  },
}, store);
assert.equal(records.get("user_inv_js").lastInvoiceUrl, null, "javascript: invoice URL must be rejected");
await processDodoWebhookEvent("evt_bad_invoice_http", {
  type: "subscription.active",
  timestamp: new Date(baseTime + 19_500).toISOString(),
  data: {
    subscription_id: "sub_inv_http",
    product_id: "prod_pro_mo",
    next_billing_date: futurePeriod,
    invoice_url: "http://evil.example/inv.pdf",
    metadata: { userId: "user_inv_http" },
  },
}, store);
assert.equal(records.get("user_inv_http").lastInvoiceUrl, null, "http:// invoice URL must be rejected");

// 4j. active/trialing with null currentPeriodEnd must not grant paid access
const nullPeriodEnt = computeEntitlements({
  clerkUserId: "user_null_period",
  workspaceId: "user_null_period",
  dodoCustomerId: "cus_np",
  dodoSubscriptionId: "sub_np",
  plan: "pro",
  billingInterval: "month",
  status: "active",
  currentPeriodEnd: null,
  pastDueEndsAt: null,
  cancelAtPeriodEnd: false,
  lastEventId: "evt_np",
  lastEventAt: new Date(baseTime).toISOString(),
  lastInvoiceUrl: null,
});
assert.equal(nullPeriodEnt.isPro, false, "active with null currentPeriodEnd must not grant Pro");

// 4k. getRequestOrigin ignores spoofed x-forwarded-host / x-forwarded-proto
const prevEnv = process.env.NODE_ENV;
process.env.NODE_ENV = "production";
assert.equal(
  getRequestOrigin(new Request("https://slingif.com/api/billing/checkout", {
    headers: { "x-forwarded-host": "evil.example", "x-forwarded-proto": "http" },
  })),
  "https://slingif.com",
);
assert.equal(
  getRequestOrigin(new Request("http://localhost:3000/api/billing/checkout", {
    headers: { host: "localhost:3000" },
  })),
  "https://slingif.com",
  "production must never return localhost",
);
process.env.NODE_ENV = "development";
assert.equal(
  getRequestOrigin(new Request("http://localhost:3000/api/billing/checkout", {
    headers: { host: "localhost:3000", "x-forwarded-host": "evil.example", "x-forwarded-proto": "https" },
  })),
  "http://localhost:3000",
  "dev must allow matching localhost and ignore x-forwarded-host",
);
assert.equal(
  getRequestOrigin(new Request("http://localhost:3000/api/billing/checkout", {
    headers: { host: "evil.example" },
  })),
  "https://slingif.com",
  "dev must reject mismatched host header",
);
process.env.NODE_ENV = prevEnv;

console.log(JSON.stringify({
  ok: true,
  plans: PLANS.map((p) => ({ id: p.id, monthly: p.monthlyUsd, yearly: p.yearlyUsd })),
  signatureChecks: "valid/tampered/invalid/replay passed",
  lifecycleChecks: "free/active/duplicate/plan_changed/grace/cancelled/refund/dispute passed",
  securityChecks: "unknown-product/stale-event/terminal-states/sub-mismatch/invalid-status/unclaim-retry/https-invoice/null-period/origin-allowlist passed",
}));
`;

  const runnerPath = path.join(tmpDir, "run-dodo-check.mjs");
  fs.writeFileSync(runnerPath, runner, "utf8");
  const out = execFileSync(process.execPath, [runnerPath], { encoding: "utf8" });
  process.stdout.write(out);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

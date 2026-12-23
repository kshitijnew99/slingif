import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { Webhook } from "standardwebhooks";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const baseUrl = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const runSigned = process.argv.includes("--signed");

function readEnvLocal(key) {
  const envPath = path.join(appDir, ".env.local");
  if (!fs.existsSync(envPath)) return null;
  const line = fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() || null : null;
}

async function check(label, fn) {
  try {
    await fn();
    console.log(`PASS  ${label}`);
  } catch (err) {
    console.error(`FAIL  ${label}: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}

await check("GET /pricing shows locked prices", async () => {
  const res = await fetch(`${baseUrl}/pricing`);
  assert.equal(res.status, 200);
  const html = await res.text();
  for (const token of ["$19", "$39", "2 months free", "Dodo Payments"]) {
    assert.ok(html.includes(token), `Missing "${token}" on /pricing`);
  }
});

await check("GET /refund-policy returns 200", async () => {
  const res = await fetch(`${baseUrl}/refund-policy`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes("Dodo Payments"), 'Missing "Dodo Payments" on /refund-policy');
});

for (const [method, route] of [
  ["GET", "/api/billing/status"],
  ["POST", "/api/billing/checkout"],
  ["POST", "/api/billing/portal"],
  ["POST", "/api/billing/cancel"],
  ["POST", "/api/billing/change-plan"],
  ["GET", "/api/studio/launch-video"],
  ["GET", "/api/keys-status"],
]) {
  await check(`${method} ${route} requires auth (401)`, async () => {
    const res = await fetch(`${baseUrl}${route}`, {
      method,
      headers: method === "POST" ? { "content-type": "application/json" } : undefined,
      body: method === "POST" ? JSON.stringify({ plan: "pro", interval: "month" }) : undefined,
    });
    assert.equal(res.status, 401, `Expected 401, got ${res.status}`);
  });
}

await check("POST /api/webhooks/dodo rejects empty body (400)", async () => {
  const res = await fetch(`${baseUrl}/api/webhooks/dodo`, { method: "POST", body: "" });
  assert.equal(res.status, 400);
});

await check("POST /api/webhooks/dodo rejects invalid signature (401)", async () => {
  const res = await fetch(`${baseUrl}/api/webhooks/dodo`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "webhook-id": "msg_invalid",
      "webhook-signature": "v1,invalid",
      "webhook-timestamp": String(Math.floor(Date.now() / 1000)),
    },
    body: JSON.stringify({ type: "test.ping", data: {} }),
  });
  assert.equal(res.status, 401);
});

if (runSigned) {
  await check("POST /api/webhooks/dodo accepts signed webhook & deduplicates replay", async () => {
    const secret = process.env.DODO_WEBHOOK_SECRET?.trim() || readEnvLocal("DODO_WEBHOOK_SECRET");
    assert.ok(secret, "DODO_WEBHOOK_SECRET is missing in environment and app/.env.local");

    const wh = new Webhook(secret);
    const now = new Date();
    const ts = String(Math.floor(now.getTime() / 1000));
    const eventId = `local_ping_${crypto.randomBytes(6).toString("hex")}`;
    const body = JSON.stringify({ type: "test.ping", timestamp: now.toISOString(), data: {} });
    const sig = wh.sign(eventId, now, body);
    const headers = {
      "content-type": "application/json",
      "webhook-id": eventId,
      "webhook-signature": sig,
      "webhook-timestamp": ts,
    };

    const r1 = await fetch(`${baseUrl}/api/webhooks/dodo`, { method: "POST", headers, body });
    const j1 = await r1.json();
    assert.equal(r1.status, 200, `First delivery expected 200, got ${r1.status}: ${JSON.stringify(j1)}`);
    assert.equal(j1.duplicate, false, `First delivery should not be duplicate: ${JSON.stringify(j1)}`);

    const r2 = await fetch(`${baseUrl}/api/webhooks/dodo`, { method: "POST", headers, body });
    const j2 = await r2.json();
    assert.equal(r2.status, 200, `Duplicate delivery expected 200, got ${r2.status}: ${JSON.stringify(j2)}`);
    assert.equal(j2.duplicate, true, `Second delivery must be duplicate: ${JSON.stringify(j2)}`);
  });
}

if (!runSigned) {
  console.log("INFO  Pass --signed to test a live signed webhook delivery & DB deduplication.");
}

import { NextResponse } from "next/server";
import { brand } from "@/lib/brand";

const CONTACT_DESTINATION = "kshitijraoranjannew99@gmail.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_RATE_LIMIT = 5;
const CONTACT_RATE_WINDOW_MS = 60_000;

// ponytail: isolate-local sliding window resets on cold start and isn't shared across PoPs;
// upgrade to a Cloudflare Rate Limiting rule and/or Turnstile challenge for distributed spam protection.
const contactHits = new Map<string, number[]>();

function getClientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - CONTACT_RATE_WINDOW_MS;
  if (contactHits.size > 1000) {
    for (const [k, ts] of contactHits) {
      if (ts.length === 0 || ts[ts.length - 1] <= cutoff) contactHits.delete(k);
    }
  }
  const recent = (contactHits.get(key) ?? []).filter((t) => t > cutoff);
  if (recent.length >= CONTACT_RATE_LIMIT) {
    contactHits.set(key, recent);
    const retryAfterSec = Math.max(1, Math.ceil((recent[0] + CONTACT_RATE_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  recent.push(now);
  contactHits.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  company?: unknown;
};

type CloudflareEnvWithEmail = {
  CONTACT_EMAIL?: SendEmail;
};

function stripHeaderBreaks(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

async function getContactMailer(): Promise<SendEmail | undefined> {
  try {
    const spec = "cloudflare:workers";
    const mod = (await import(/* @vite-ignore */ spec)) as { env?: CloudflareEnvWithEmail };
    return mod.env?.CONTACT_EMAIL;
  } catch {
    return undefined;
  }
}

export async function POST(req: Request) {
  const limit = checkRateLimit(getClientIp(req));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let body: ContactPayload;
  try {
    body = (await req.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Silently accept honeypot submissions from automated bots.
  if (typeof body.company === "string" && body.company.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = stripHeaderBreaks(typeof body.name === "string" ? body.name : "");
  const email = stripHeaderBreaks(typeof body.email === "string" ? body.email : "");
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 });
  }
  if (name.length > 120) {
    return NextResponse.json({ error: "Name must be 120 characters or fewer." }, { status: 400 });
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (message.length > 5000) {
    return NextResponse.json({ error: "Message must be 5,000 characters or fewer." }, { status: 400 });
  }

  const mailer = await getContactMailer();
  if (!mailer) {
    return NextResponse.json(
      { error: `Email delivery is unavailable in this environment. Email ${brand.contactEmail} directly.` },
      { status: 503 },
    );
  }

  try {
    await mailer.send({
      from: { email: brand.contactEmail, name: `${brand.name} Contact` },
      to: CONTACT_DESTINATION,
      replyTo: { email, name },
      subject: `[${brand.name} Contact] ${name}`,
      text: [
        `New contact form message from ${brand.url}/contact`,
        `Aliases routed to this inbox: hello@slingif.com, admin@slingif.com`,
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const detail = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error";
    console.error("[contact] failed to send email", detail);
    return NextResponse.json(
      { error: `Could not send your message right now. Please email ${brand.contactEmail} directly.` },
      { status: 502 },
    );
  }
}

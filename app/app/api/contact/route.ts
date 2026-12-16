import { NextResponse } from "next/server";
import { brand } from "@/lib/brand";

const CONTACT_DESTINATION = "kshitijraoranjannew99@gmail.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    console.error("[contact] failed to send email", err);
    return NextResponse.json(
      { error: `Could not send your message right now. Please email ${brand.contactEmail} directly.` },
      { status: 502 },
    );
  }
}

import DodoPayments from "dodopayments";
import { Webhook } from "standardwebhooks";

export function getDodoEnvironment(): "test_mode" | "live_mode" {
  const raw = (process.env.DODO_ENVIRONMENT ?? "test").trim().toLowerCase();
  return raw === "live" || raw === "live_mode" ? "live_mode" : "test_mode";
}

export function isDodoConfigured(): boolean {
  return Boolean(process.env.DODO_API_KEY?.trim());
}

export function createDodoClient(): DodoPayments {
  const apiKey = process.env.DODO_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("DODO_API_KEY is not configured");
  }
  return new DodoPayments({
    bearerToken: apiKey,
    environment: getDodoEnvironment(),
  });
}

export type VerifiedWebhookHeaders = {
  "webhook-id": string;
  "webhook-signature": string;
  "webhook-timestamp": string;
};

/**
 * Verifies a raw webhook request body using the Standard Webhooks spec (signature + timestamp replay window).
 * Throws if secret is unset, headers are missing, signature fails, or timestamp is outside tolerance.
 */
export function verifyDodoWebhookSignature<T = unknown>(
  rawBody: string,
  headers: Headers,
  secretOverride?: string,
): { eventId: string; payload: T } {
  const secret = (secretOverride ?? process.env.DODO_WEBHOOK_SECRET ?? "").trim();
  if (!secret) {
    throw new Error("DODO_WEBHOOK_SECRET is not configured");
  }
  const webhookId = headers.get("webhook-id")?.trim();
  const webhookSignature = headers.get("webhook-signature")?.trim();
  const webhookTimestamp = headers.get("webhook-timestamp")?.trim();
  if (!webhookId || !webhookSignature || !webhookTimestamp) {
    throw new Error("Missing required webhook signature headers");
  }

  const verifiedHeaders: VerifiedWebhookHeaders = {
    "webhook-id": webhookId,
    "webhook-signature": webhookSignature,
    "webhook-timestamp": webhookTimestamp,
  };

  const wh = new Webhook(secret);
  const payload = wh.verify(rawBody, verifiedHeaders) as T;
  return { eventId: webhookId, payload };
}

export function getRequestOrigin(req: Request): string {
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (host) {
    const cleanHost = host.split(",")[0].trim();
    const cleanProto = cleanHost.startsWith("localhost") || cleanHost.startsWith("127.0.0.1") ? "http" : proto.split(",")[0].trim();
    return `${cleanProto}://${cleanHost}`;
  }
  return "https://slingif.com";
}

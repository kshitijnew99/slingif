import { clerkMiddleware } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

const NON_LOCALIZED_EXACT = new Set([
  "/login",
  "/signup",
  "/onboarding",
  "/verify-error",
  "/pricing",
  "/refund-policy",
  "/small-business-lead-generation",
  "/local-business-leads",
  "/tools/businesses-near-me-without-website",
  "/without-website/restaurants",
  "/playbooks/how-to-find-businesses-without-websites",
  "/playbooks/how-to-get-web-design-clients",
  "/sitemap.xml",
  "/sitemap-index.xml",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/manifest.webmanifest",
  "/icon.svg",
  "/404",
  "/500",
]);

const NON_LOCALIZED_PREFIXES = ["/api/", "/trpc/", "/__clerk/", "/app/", "/d/", "/onboarding/", "/sign-in/", "/sign-up/", "/login/", "/signup/"];

const NOINDEX_EXACT = new Set(["/login", "/signup", "/sign-in", "/sign-up", "/onboarding", "/app", "/d", "/verify-error"]);
const NOINDEX_PREFIXES = ["/app/", "/d/", "/onboarding/", "/sign-in/", "/sign-up/", "/login/", "/signup/"];

function shouldLocalize(pathname: string): boolean {
  if (NON_LOCALIZED_EXACT.has(pathname) || pathname === "/app" || pathname === "/d" || pathname === "/sign-in" || pathname === "/sign-up") {
    return false;
  }
  return !NON_LOCALIZED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isNoindexPath(pathname: string): boolean {
  return NOINDEX_EXACT.has(pathname) || NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function stripEnPrefix(pathname: string): string | null {
  if (pathname === "/en" || pathname === "/en/") return "/";
  if (pathname.startsWith("/en/")) {
    // Collapse repeated leading slashes so /en//evil.com can never become a protocol-relative redirect.
    const stripped = pathname.slice(3).replace(/^\/+/, "/").replace(/\/+$/, "");
    return stripped || "/";
  }
  return null;
}

const handleAuthAndIntl = clerkMiddleware((_auth, req) => {
  const { pathname } = req.nextUrl;
  if (shouldLocalize(pathname)) {
    return intlMiddleware(req);
  }
});

const PRODUCTION_ORIGIN = "https://slingif.com";
const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const JSON_API_PATHS = new Set([
  "/api/audit",
  "/api/scrape",
  "/api/workspace",
  "/api/contact",
  "/api/billing/checkout",
  "/api/billing/change-plan",
  "/api/demos/generate",
  "/api/demos/build-custom",
  "/api/demos/publish",
]);

// Enforce clickjacking/base/object protections immediately; keep the full
// directive policy report-only until unknown GTM container tags are verified.
const ENFORCED_CSP = "frame-ancestors 'none'; base-uri 'self'; object-src 'none';";
const REPORT_ONLY_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://accounts.google.com https://*.clerk.accounts.dev https://clerk.slingif.com https://*.clerk.com https://challenges.cloudflare.com https://static.cloudflareinsights.com https://cdn.tailwindcss.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
  "img-src 'self' https: data: blob:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://accounts.google.com https://*.clerk.accounts.dev https://clerk.slingif.com https://*.clerk.com https://clerk-telemetry.com https://*.basemaps.cartocdn.com https://www.google.com https://cloudflareinsights.com",
  "frame-src 'self' https://accounts.google.com https://*.clerk.accounts.dev https://clerk.slingif.com https://*.clerk.com https://challenges.cloudflare.com https://maps.google.com https://www.google.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

function isAllowedOrigin(rawOrigin: string, reqHostname: string): boolean {
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.origin === PRODUCTION_ORIGIN) return true;
    const isLocalReq = reqHostname === "localhost" || reqHostname === "127.0.0.1";
    return (
      isLocalReq &&
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

function guardApiMutation(req: NextRequest): NextResponse | null {
  const { pathname } = req.nextUrl;
  if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) return null;
  if (!pathname.startsWith("/api/")) return null;
  if (pathname === "/api/webhooks" || pathname.startsWith("/api/webhooks/")) return null;

  const reqHostname = req.nextUrl.hostname.toLowerCase();
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const secFetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();

  if (origin !== null) {
    if (!isAllowedOrigin(origin, reqHostname)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
    }
  } else if (referer !== null) {
    if (!isAllowedOrigin(referer, reqHostname)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
    }
  } else if (secFetchSite === "cross-site") {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (JSON_API_PATHS.has(normalizedPath)) {
    const contentType = req.headers.get("content-type")?.trim() ?? "";
    if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
      return NextResponse.json({ error: "Content-Type must be application/json" }, { status: 415 });
    }
  }

  return null;
}

function secureNextLocaleCookie(headers: Headers): void {
  const setCookies = headers.getSetCookie();
  if (setCookies.length === 0) return;

  let changed = false;
  const updated = setCookies.map((cookie) => {
    if (/^NEXT_LOCALE=/i.test(cookie) && !/;\s*secure\b/i.test(cookie)) {
      changed = true;
      return `${cookie}; Secure`;
    }
    return cookie;
  });

  if (changed) {
    headers.delete("set-cookie");
    for (const cookie of updated) {
      headers.append("set-cookie", cookie);
    }
  }
}

function setSecurityHeaders(headers: Headers, isHttps: boolean, noindex: boolean, isDemoRoute = false): void {
  if (isHttps) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    secureNextLocaleCookie(headers);
  }
  if (noindex) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (!isDemoRoute) {
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (!headers.has("Content-Security-Policy")) {
      headers.set("Content-Security-Policy", ENFORCED_CSP);
      headers.set("Content-Security-Policy-Report-Only", REPORT_ONLY_CSP);
    }
  }
}

function applySecurityHeaders(res: Response, isHttps: boolean, noindex = false, isDemoRoute = false): Response {
  try {
    setSecurityHeaders(res.headers, isHttps, noindex, isDemoRoute);
    return res;
  } catch {
    const headers = new Headers(res.headers);
    setSecurityHeaders(headers, isHttps, noindex, isDemoRoute);
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  }
}

export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  const rawHost = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host).toLowerCase();
  const hostname = rawHost.split(":")[0];
  const rawProto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
  const proto = rawProto.split(",")[0].trim().toLowerCase();
  const isHttps = proto === "https";
  const enTarget = stripEnPrefix(req.nextUrl.pathname);
  const noindex = isNoindexPath(req.nextUrl.pathname) || (enTarget !== null && isNoindexPath(enTarget));
  const isDemoRoute = req.nextUrl.pathname.startsWith("/d/");

  if (hostname === "www.slingif.com" || (hostname === "slingif.com" && proto === "http")) {
    const targetPath = enTarget ?? req.nextUrl.pathname;
    const target = new URL(`${targetPath}${req.nextUrl.search}`, PRODUCTION_ORIGIN);
    return applySecurityHeaders(NextResponse.redirect(target, 301), isHttps, noindex, isDemoRoute);
  }

  if (enTarget !== null) {
    const origin = hostname === "slingif.com" ? PRODUCTION_ORIGIN : req.url;
    const target = new URL(`${enTarget}${req.nextUrl.search}`, origin);
    return applySecurityHeaders(NextResponse.redirect(target, 301), isHttps, noindex, isDemoRoute);
  }

  const blocked = guardApiMutation(req);
  if (blocked) {
    return applySecurityHeaders(blocked, isHttps, noindex, isDemoRoute);
  }

  const res = await handleAuthAndIntl(req, event);
  return applySecurityHeaders(res ?? NextResponse.next(), isHttps, noindex, isDemoRoute);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};

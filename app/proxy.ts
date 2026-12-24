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
  "/manifest.webmanifest",
  "/opengraph-image",
  "/icon.svg",
  "/404",
  "/500",
]);

const NON_LOCALIZED_PREFIXES = ["/api/", "/trpc/", "/__clerk/", "/app/", "/onboarding/", "/sign-in/", "/sign-up/", "/login/", "/signup/"];

const NOINDEX_EXACT = new Set(["/login", "/signup", "/sign-in", "/sign-up", "/onboarding", "/app", "/verify-error"]);
const NOINDEX_PREFIXES = ["/app/", "/onboarding/", "/sign-in/", "/sign-up/", "/login/", "/signup/"];

function shouldLocalize(pathname: string): boolean {
  if (NON_LOCALIZED_EXACT.has(pathname) || pathname === "/app" || pathname === "/sign-in" || pathname === "/sign-up") {
    return false;
  }
  return !NON_LOCALIZED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isNoindexPath(pathname: string): boolean {
  return NOINDEX_EXACT.has(pathname) || NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

const handleAuthAndIntl = clerkMiddleware((_auth, req) => {
  const { pathname } = req.nextUrl;
  if (shouldLocalize(pathname)) {
    return intlMiddleware(req);
  }
  if (isNoindexPath(pathname)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
});

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const rawHost = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host).toLowerCase();
  const hostname = rawHost.split(":")[0];
  const proto = (req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "")).toLowerCase();

  if (hostname === "www.slingif.com" || (hostname === "slingif.com" && proto === "http")) {
    const target = new URL(`${req.nextUrl.pathname}${req.nextUrl.search}`, "https://slingif.com");
    return NextResponse.redirect(target, 301);
  }

  return handleAuthAndIntl(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};

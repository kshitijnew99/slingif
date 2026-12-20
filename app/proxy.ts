import { clerkMiddleware } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

const NON_LOCALIZED_EXACT = new Set([
  "/login",
  "/signup",
  "/onboarding",
  "/verify-error",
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

const NON_LOCALIZED_PREFIXES = ["/api/", "/trpc/", "/__clerk/", "/app/", "/onboarding/", "/sign-in/", "/sign-up/"];

function shouldLocalize(pathname: string): boolean {
  if (NON_LOCALIZED_EXACT.has(pathname) || pathname === "/app" || pathname === "/sign-in" || pathname === "/sign-up") {
    return false;
  }
  return !NON_LOCALIZED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default clerkMiddleware((_auth, req) => {
  if (shouldLocalize(req.nextUrl.pathname)) {
    return intlMiddleware(req);
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};

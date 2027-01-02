import { NextResponse } from "next/server";
import { getArchetypeById, getDefaultArchetypeForLead } from "@/lib/demoArchetypes";
import { renderDemoSiteHtml } from "@/lib/demoHtml";
import { getPublishedDemoBySlug, incrementDemoViewCount } from "@/lib/demos-db";
import { isValidDemoSlug } from "@/lib/demoTypes";
import { getDefaultStyleForLead, getStyleById } from "@/lib/designStyles";

// Strict sandbox CSP WITHOUT allow-same-origin: isolates every published demo
// in an opaque origin so it cannot access slingif.com cookies, storage, or APIs.
const DEMO_CSP = [
  "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox",
  "default-src 'none'",
  "script-src 'unsafe-inline' https://cdn.tailwindcss.com",
  "style-src 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com data:",
  "img-src https: data:",
  "frame-src https://maps.google.com https://www.google.com",
].join("; ");

function demoHeaders(status = 200): HeadersInit {
  return {
    "content-type": "text/html; charset=utf-8",
    "x-robots-tag": "noindex, nofollow",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "content-security-policy": DEMO_CSP,
    "cache-control": status === 200 ? "public, max-age=60, stale-while-revalidate=300" : "no-store",
  };
}

function notFoundHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Demo not found</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;padding:24px}
main{max-width:420px;text-align:center;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px}
a{display:inline-block;margin-top:16px;color:#076ff8;text-decoration:none;font-weight:600}
</style>
</head>
<body>
<main>
<h1>Demo link unavailable</h1>
<p>This demo preview has been unpublished or the link is incorrect.</p>
<a href="https://slingif.com">Visit Slingif →</a>
</main>
</body>
</html>`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  if (!isValidDemoSlug(slug)) {
    return new NextResponse(notFoundHtml(), { status: 404, headers: demoHeaders(404) });
  }

  const record = await getPublishedDemoBySlug(slug);
  if (!record) {
    return new NextResponse(notFoundHtml(), { status: 404, headers: demoHeaders(404) });
  }

  void incrementDemoViewCount(slug);

  const style =
    getStyleById(record.styleId) ??
    getDefaultStyleForLead(record.leadSnapshot.id, record.leadSnapshot.category);
  const archetype =
    getArchetypeById(record.archetypeId) ??
    getDefaultArchetypeForLead(record.leadSnapshot.id);

  const html = record.customHtml
    ? record.customHtml
    : renderDemoSiteHtml(record.leadSnapshot, style, archetype, {
        customCopy: record.customCopy,
        watermarked: record.watermarked,
      });

  return new NextResponse(html, { status: 200, headers: demoHeaders(200) });
}

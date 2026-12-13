import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    apify: Boolean(process.env.APIFY_TOKEN),
    pagespeed: Boolean(process.env.GOOGLE_PAGESPEED_KEY),
  });
}

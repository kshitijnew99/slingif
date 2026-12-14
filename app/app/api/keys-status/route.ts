import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return NextResponse.json({
    apify: Boolean(process.env.APIFY_TOKEN),
    pagespeed: Boolean(process.env.GOOGLE_PAGESPEED_KEY),
  });
}

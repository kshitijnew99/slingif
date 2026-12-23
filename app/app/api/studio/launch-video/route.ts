import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserEntitlements } from "@/lib/billing-db";

/** Server-side gate for the Studio-only launch video workflow. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const entitlements = await getUserEntitlements(userId);
  if (!entitlements.isStudio) {
    return NextResponse.json(
      { error: "Launch video requires a Studio plan.", code: "studio_required", plan: entitlements.plan },
      { status: 403 },
    );
  }

  return NextResponse.json({
    enabled: true,
    plan: entitlements.plan,
    limits: entitlements.limits,
  });
}

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { countMonthlyScrapeRuns, getBillingRecord } from "@/lib/billing-db";
import { computeEntitlements } from "@/lib/entitlements";
import { getCheckoutAvailability } from "@/lib/pricing";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const [record, monthlyRuns] = await Promise.all([
    getBillingRecord(userId),
    countMonthlyScrapeRuns(userId),
  ]);
  const entitlements = computeEntitlements(record);

  return NextResponse.json({
    entitlements,
    usage: {
      monthlyRuns,
      maxMonthlyRuns: entitlements.limits.liveScrapeRunsPerMonth,
    },
    lastInvoiceUrl: record?.lastInvoiceUrl ?? null,
    checkoutAvailability: getCheckoutAvailability(),
  });
}

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getBillingRecord } from "@/lib/billing-db";
import { createDodoClient, getRequestOrigin, isDodoConfigured } from "@/lib/dodo";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  if (!isDodoConfigured()) {
    return NextResponse.json({ error: "Billing portal is not configured yet." }, { status: 503 });
  }

  const record = await getBillingRecord(userId);
  if (!record?.dodoCustomerId) {
    return NextResponse.json({ error: "No billing customer found for this account yet." }, { status: 404 });
  }

  try {
    const client = createDodoClient();
    const origin = getRequestOrigin(req);
    const portal = await client.customers.customerPortal.create(record.dodoCustomerId, {
      return_url: `${origin}/app/settings/billing`,
    });
    return NextResponse.json({ url: portal.link });
  } catch (err) {
    console.error("[billing/portal] failed", {
      name: err instanceof Error ? err.name : typeof err,
      message: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ error: "Unable to open the billing portal right now. Please try again." }, { status: 502 });
  }
}

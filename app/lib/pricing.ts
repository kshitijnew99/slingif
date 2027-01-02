import { brand } from "@/lib/brand";

export type PlanId = "free" | "pro" | "studio";
export type PaidPlanId = Exclude<PlanId, "free">;
export type BillingInterval = "month" | "year";

export type PlanLimits = {
  liveScrapeRunsPerMonth: number;
  maxLeadsPerRun: number;
  maxSavedLeads: number;
  maxSavedRuns: number;
  maxPublishedDemos: number;
  aiCopyGenerationsPerMonth: number;
  demoWatermark: boolean;
  launchVideo: boolean;
  aeoGeoSeo: boolean;
  supportTier: string;
};

export type PlanDefinition = {
  id: PlanId;
  name: string;
  tagline: string;
  popular?: boolean;
  monthlyUsd: number;
  yearlyUsd: number;
  limits: PlanLimits;
  highlights: string[];
};

export const PLANS: readonly PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    tagline: "Try live local lead generation with 4 searches per month.",
    monthlyUsd: 0,
    yearlyUsd: 0,
    limits: {
      liveScrapeRunsPerMonth: 4,
      maxLeadsPerRun: 25,
      maxSavedLeads: 100,
      maxSavedRuns: 4,
      maxPublishedDemos: 1,
      aiCopyGenerationsPerMonth: 3,
      demoWatermark: true,
      launchVideo: false,
      aeoGeoSeo: false,
      supportTier: "Community & FAQ",
    },
    highlights: [
      "4 live niche & city searches / month",
      "Up to 25 leads per search (100 total)",
      "1 published multi-page demo link (with badge)",
      "3 AI demo copy generations / month",
      "70 design styles + 8 layout archetypes",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For freelancers running live local outreach every week.",
    popular: true,
    monthlyUsd: 19,
    yearlyUsd: 190,
    limits: {
      liveScrapeRunsPerMonth: 25,
      maxLeadsPerRun: 25,
      maxSavedLeads: 500,
      maxSavedRuns: 20,
      maxPublishedDemos: 25,
      aiCopyGenerationsPerMonth: 50,
      demoWatermark: false,
      launchVideo: false,
      aeoGeoSeo: true,
      supportTier: "Standard email support",
    },
    highlights: [
      "25 live niche & city searches / month",
      "Up to 25 leads per search",
      "25 live published demo links (no badge)",
      "50 AI demo copy generations / month",
      "500 saved leads across 20 projects",
      "AEO, GEO & SEO checklists",
      "Standard email support",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    tagline: "For small studios scaling multi-city client pipelines.",
    monthlyUsd: 39,
    yearlyUsd: 390,
    limits: {
      liveScrapeRunsPerMonth: 100,
      maxLeadsPerRun: 50,
      maxSavedLeads: 2500,
      maxSavedRuns: 100,
      maxPublishedDemos: 100,
      aiCopyGenerationsPerMonth: 200,
      demoWatermark: false,
      launchVideo: true,
      aeoGeoSeo: true,
      supportTier: "Priority email support",
    },
    highlights: [
      "Everything in Pro",
      "100 live published demo links (no badge)",
      "200 AI demo copy generations / month",
      "Launch video workflow included",
      "100 live searches / month (4× Pro)",
      "Up to 50 leads per search & 2,500 saved leads",
      "Priority email support",
    ],
  },
] as const;

export const PLAN_BY_ID: Record<PlanId, PlanDefinition> = {
  free: PLANS[0],
  pro: PLANS[1],
  studio: PLANS[2],
};

export const ANNUAL_BADGE = "2 months free";

export const PRICING_FAQ = [
  {
    q: "Is my client website price the same as my Slingif subscription?",
    a: "No. Free, Pro, and Studio cover the Slingif software subscription. Whatever one-time fee you charge a local business for a website is set by you in Settings and paid directly between you and your client.",
  },
  {
    q: "Which currencies and payment methods are supported?",
    a: "Global subscription pricing is listed in USD. Checkout is processed by Dodo Payments (Merchant of Record), which supports major cards and local payment methods including INR and UPI for Indian customers.",
  },
  {
    q: "How does annual billing work?",
    a: "Annual plans are billed once per year and include 2 months free compared to monthly billing: Pro is $190/year (instead of $228) and Studio is $390/year (instead of $468).",
  },
  {
    q: "What happens if I cancel?",
    a: "You can cancel anytime from Billing settings. Your paid features remain active until the end of your current billing period, and you will not be charged again.",
  },
  {
    q: "Who issues my invoice and handles taxes?",
    a: "Dodo Payments acts as Merchant of Record and handles global VAT, GST, sales tax, invoices, receipts, and payment security on every subscription order.",
  },
] as const;

export type CheckoutAvailability = {
  pro: { month: boolean; year: boolean };
  studio: { month: boolean; year: boolean };
};

/** Server-side only helper: resolves the Dodo Payments product ID from env vars. */
export function getDodoProductId(plan: PaidPlanId, interval: BillingInterval): string | null {
  const map: Record<PaidPlanId, Record<BillingInterval, string | undefined>> = {
    pro: {
      month: process.env.DODO_PRO_MONTHLY_PRODUCT_ID,
      year: process.env.DODO_PRO_YEARLY_PRODUCT_ID,
    },
    studio: {
      month: process.env.DODO_STUDIO_MONTHLY_PRODUCT_ID,
      year: process.env.DODO_STUDIO_YEARLY_PRODUCT_ID,
    },
  };
  const val = map[plan][interval]?.trim();
  return val ? val : null;
}

/** Server-side only helper: checks which paid plan+interval checkouts have product IDs configured. */
export function getCheckoutAvailability(): CheckoutAvailability {
  const apiReady = Boolean(process.env.DODO_API_KEY?.trim());
  return {
    pro: {
      month: apiReady && Boolean(getDodoProductId("pro", "month")),
      year: apiReady && Boolean(getDodoProductId("pro", "year")),
    },
    studio: {
      month: apiReady && Boolean(getDodoProductId("studio", "month")),
      year: apiReady && Boolean(getDodoProductId("studio", "year")),
    },
  };
}

/** Server-side only helper: maps a Dodo product ID back to { plan, interval }. */
export function resolvePlanFromProductId(
  productId: string | null | undefined,
): { plan: PaidPlanId; interval: BillingInterval } | null {
  if (!productId) return null;
  const trimmed = productId.trim();
  for (const plan of ["pro", "studio"] as const) {
    for (const interval of ["month", "year"] as const) {
      if (getDodoProductId(plan, interval) === trimmed) {
        return { plan, interval };
      }
    }
  }
  return null;
}

/** Compatibility export derived from the single source of truth PLANS config. */
export const TOOL_PRICING = {
  note: `These prices are for the ${brand.name} software subscription (billed via Dodo Payments, Merchant of Record). They are separate from the one-time website offer you set for a local business.`,
  columns: [
    { id: "free", name: "Free", price: "$0", blurb: PLAN_BY_ID.free.tagline },
    { id: "pro", name: "Pro", price: "$19/mo", blurb: PLAN_BY_ID.pro.tagline, popular: true },
    { id: "studio", name: "Studio", price: "$39/mo", blurb: PLAN_BY_ID.studio.tagline },
  ],
  groups: [
    {
      name: "Pipeline & limits",
      rows: [
        { label: "Seeded demo run", free: true, pro: true, studio: true },
        { label: "Live searches / month", free: "4", pro: "25", studio: "100" },
        { label: "Leads per search", free: "25", pro: "25", studio: "50" },
        { label: "Saved leads", free: "100", pro: "500", studio: "2,500" },
        { label: "Saved projects", free: "4", pro: "20", studio: "100" },
        { label: "Published multi-page demos", free: "1", pro: "25", studio: "100" },
        { label: "AI copy generations / month", free: "3", pro: "50", studio: "200" },
        { label: "Remove Slingif demo badge", free: false, pro: true, studio: true },
      ],
    },
    {
      name: "Platform & support",
      rows: [
        { label: "Audit, Rank, Build & Outreach", free: true, pro: true, studio: true },
        { label: "AEO, GEO & SEO checklists", free: false, pro: true, studio: true },
        { label: "Launch video", free: false, pro: false, studio: true },
        { label: "Priority support", free: false, pro: false, studio: true },
      ],
    },
  ],
} as const;

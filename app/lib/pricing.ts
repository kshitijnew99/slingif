import { brand } from "@/lib/brand";

/** TODO(pricing): tool prices are undecided. These labels are placeholders, not final prices. */
export const TOOL_PRICING = {
  note: `These prices are for the ${brand.name} tool itself. They are separate from the ₹15,000 website offer a freelancer makes to a local business.`,
  columns: [
    { id: "free", name: "Free demo run", price: "Free", blurb: "Seeded Bandra run, no keys required." },
    { id: "pro", name: "Pro", price: "Coming soon", blurb: "Your own niche and city.", popular: true },
    { id: "studio", name: "Studio", price: "Coming soon", blurb: "For a small studio. Details later." },
  ],
  groups: [
    {
      name: "Features",
      rows: [
        { label: "Scraping", free: true, pro: true, studio: true },
        { label: "Auditing", free: true, pro: true, studio: true },
        { label: "Ranking", free: true, pro: true, studio: true },
        { label: "Building", free: true, pro: true, studio: true },
        { label: "Outreach", free: true, pro: true, studio: true },
      ],
    },
    {
      name: "Platform",
      rows: [
        { label: "AEO", free: false, pro: true, studio: true },
        { label: "GEO", free: false, pro: true, studio: true },
        { label: "SEO", free: false, pro: true, studio: true },
        { label: "Launch video", free: false, pro: false, studio: true },
      ],
    },
  ],
} as const;

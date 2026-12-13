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
      name: "Pipeline",
      rows: [
        { label: "Seeded demo run", free: true, pro: true, studio: true },
        { label: "Live scrape of your niche and city", free: false, pro: true, studio: true },
        { label: "Audit, rank, build prompt, outreach drafts", free: true, pro: true, studio: true },
      ],
    },
    {
      name: "Outreach",
      rows: [
        { label: "Hinglish and English drafts", free: true, pro: true, studio: true },
        { label: "Saved runs", free: false, pro: true, studio: true },
        { label: "Team seats", free: false, pro: false, studio: true },
      ],
    },
    {
      name: "Support",
      rows: [
        { label: "Demo mode without API keys", free: true, pro: true, studio: true },
        { label: "Email support", free: false, pro: true, studio: true },
        { label: "Studio onboarding", free: false, pro: false, studio: true },
      ],
    },
  ],
} as const;

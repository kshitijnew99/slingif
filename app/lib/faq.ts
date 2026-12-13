import { brand } from "@/lib/brand";

export const HOME_FAQ = [
  {
    q: "How to find businesses without websites?",
    a: "Search one niche and one city, then keep the listings whose website field is empty. The search returns the name, address, rating, reviews, phone, and whether a website is listed.",
  },
  {
    q: "How to find local businesses without websites?",
    a: "Use a locality, such as Bandra, Mumbai, with one niche. Local businesses without websites often still have reviews and a missing site. The list stays tied to that place so the first note can name the neighbourhood.",
  },
  {
    q: "How to find businesses without websites for free?",
    a: "Open the seeded Bandra dentist demo without API keys. That sample shows businesses without websites and the audit, rank, demo, and outreach steps. A live search of your own niche uses an Apify token when you run it.",
  },
  {
    q: "How to find businesses without websites on Google Maps?",
    a: "Look up a niche and a place on Google Maps and open listings that have no website link. The same Maps search runs for the niche and city you enter, and the public listing details are kept.",
  },
  {
    q: "How do I find businesses without websites near me?",
    a: "Type the locality you want to work, then review the businesses near that place that have no website. Searches for businesses without websites near me are locality searches here: the city field is the place, and the results stay tied to it.",
  },
  {
    q: "Is there a list of companies that don't have a website?",
    a: "There is no single public list of every company without a website. You build a list for one niche and one city from public listings, and the list marks which businesses have no website.",
  },
  {
    q: `How does ${brand.name} find businesses without websites?`,
    a: "It searches public Google Maps listings for the niche and city you choose. Each result includes whether a website is listed. Businesses with no website, or a weak site, stay on the list for audit and ranking.",
  },
  {
    q: "How does audit and ranking work?",
    a: "Audit writes the website gaps and one biggest-gap sentence. Ranking gives a 0–100 score from the website gap, reviews, rating, recency, contact details, and industry fit, so the likeliest buyer appears first.",
  },
  {
    q: "What contact details do I get including WhatsApp?",
    a: "You get the public listing details: name, category, address, phone, website when one exists, rating, and review count. A phone number can be used for WhatsApp outreach. The tool drafts the message and opens WhatsApp. It does not send the message.",
  },
  {
    q: "Can I generate a free demo before pitching?",
    a: "Yes. Build writes a prompt and shows a preview for a free demo before you pitch. You paste the prompt into Lovable, Bolt, Claude Code, or Codex, then host the demo yourself.",
  },
] as const;

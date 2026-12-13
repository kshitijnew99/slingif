import { brand } from "@/lib/brand";

export const PLAYBOOKS = [
  {
    slug: "whatsapp-pitch-structure",
    title: "WhatsApp pitch structure",
    description: "How a first WhatsApp message uses the business name, reviews, and one gap.",
    sections: [
      {
        h: "Start with their proof, not your offer",
        p: `A local owner already hears from people selling websites. The first line should prove you looked at this business. Use the city, the category, the Google rating, and the review count. Those facts are public, and they are the reason the business is worth a message. A dentist with a 4.9 rating and more than 200 reviews is a different conversation from a new listing with three reviews. The draft in ${brand.name} opens this way on purpose.`,
      },
      {
        h: "Name one gap",
        p: "The audit produces one biggest-gap sentence. Put that sentence in the message, unchanged if you can. A slow mobile site, a missing site, or a page with no WhatsApp booking is enough. Listing every gap makes the note sound like a report. One gap is easier to answer. If the sentence mentions review count or a load time, leave those numbers in. They are the part the owner can recognise.",
      },
      {
        h: "Offer the demo before the price",
        p: "The first message offers a free demo and a link. The owner can look for thirty seconds. If the demo is not ready, leave the placeholder and replace it with the hosted URL before you send. Do not attach a long proposal. The WhatsApp draft does not state a price. Price belongs later, after the owner has seen the page, and the email draft is the place that mentions ₹15,000 once with no monthly fee.",
      },
      {
        h: "Ask for yes or no",
        p: "End with a small question. Reply YES if interested. A yes/no question is easier than asking for a meeting on the first note. Keep the message short enough to read on a phone. Hinglish is the default for India because many owners reply more readily in that mix. Switch to English if the business already writes to customers in English.",
      },
      {
        h: "Follow up on day 3",
        p: "The follow-up refers to the earlier demo, repeats the gap, and puts the monthly estimate next to it. Say plainly that the figure is an estimate. Ask for a five-minute call. Do not send a third chase from this tool; it only drafts the first note and the day-3 note. Mark the lead Contacted after you send, so the follow-up list can show what is due.",
      },
      {
        h: "Send it yourself",
        p: "Copy stays editable. Replace [your-demo-link] and, on email, [Your Name]. The Send button opens WhatsApp or your mail app. Nothing is scheduled. Send on a weekday morning if you can, and keep a daily limit you can actually answer. A small number of specific notes beats a large blast of the same text.",
      },
    ],
  },
  {
    slug: "picking-a-niche-and-city",
    title: "Picking a niche and city",
    description: "How to choose a niche and a locality before the first scrape.",
    sections: [
      {
        h: "Start with a niche you can explain",
        p: "The scorer gives a higher industry-fit score to dentist, salon, clinic, spa, gym, restaurant, cafe, lawyer, doctor, and coaching. Those businesses sell trust, appointments, and a local reputation. If you have already built a site for one of them, start there. You will write a better demo, and the owner will hear that you know the category.",
      },
      {
        h: "Use a locality, not only a city",
        p: "“Dentist” plus “Bandra, Mumbai” is a tighter search than “dentist” plus “India”. A locality keeps the map readable and the outreach personal. You can mention the road or the neighbourhood because the listing already has an address. After one locality is worked, run the next one. Do not scrape a whole metro in one pass if you can only contact a handful of owners.",
      },
      {
        h: "Count is a review pile, not a quota",
        p: "The form defaults to 12 and the free scraping tier is happiest around 25 or fewer. Twelve is enough to audit, rank, and still have a second choice if the first owner does not reply. A larger count costs more of the scraping credit and creates drafts you will not send. Scrape again when the ranked list is finished.",
      },
      {
        h: "Look for trust plus a weak site",
        p: "The businesses worth building for already have reviews and a rating of about 4 or higher, and they are missing a site or running a slow one. A business with no reviews is harder to pitch, because the demo has less proof to show. A business with a fast, complete site scores lower, which is the ranking doing its job.",
      },
      {
        h: "Check that you can reach them",
        p: "A phone number, a WhatsApp number, and an email each add to the score. WhatsApp is the default channel. If a listing has no number, keep it on the list but do not make it the first build. Instagram can still receive a short note, but the draft is shorter and less specific.",
      },
      {
        h: "Repeat the same niche nearby",
        p: "After one locality, keep the niche and move to the next neighbourhood. The demo structure stays familiar, and you get faster at the pitch. Change niche only when you want a different kind of site. The onboarding screen stores your default niche, city, and count so the next scrape starts from that choice.",
      },
    ],
  },
  {
    slug: "pricing-the-website-offer",
    title: "Pricing the ₹15,000 offer",
    description: "How the one-time website price sits apart from the tool, and how to say it.",
    sections: [
      {
        h: "Two prices, kept apart",
        p: `${brand.name} may later charge for the tool itself. That is not the price you quote a clinic or a salon. The website offer in the email draft is ₹15,000 one-time, with no monthly fee. The homepage pricing table is about the tool. Do not paste tool pricing into a client message, and do not treat ₹15,000 as the cost of using this dashboard.`,
      },
      {
        h: "Say the price after the demo",
        p: "WhatsApp and Instagram drafts do not mention ₹15,000. They offer a free demo and ask for a yes or no. The email draft includes the price because email is where a written offer usually sits. If you change the price for a larger site, edit the draft before you send. Settings can store your default offer price for your own reference. The generated email still uses the existing ₹15,000 wording until you edit it.",
      },
      {
        h: "One-time is the point",
        p: "Local owners often expect a monthly website fee. The draft says the launch is one-time and that monthly fees are zero. Say that again on the call if they ask. Hosting, a domain, or later changes can be discussed separately. Do not invent a monthly plan inside the first email if your offer is the one-time build.",
      },
      {
        h: "Use the estimate carefully",
        p: "The audit shows estimated rupees left on the table each month. Use it as a conversation starter, not as a measured loss. The FAQ and the calculator both say this. A number that sounds like audited revenue will damage trust if the owner asks how it was counted. “This is an estimate from reviews and whether a site exists” is the honest line.",
      },
      {
        h: "Match the price to the work you will do",
        p: "₹15,000 fits a focused local site: mobile layout, WhatsApp booking, services, reviews, map, and contact. A shop that needs payments, inventory, or many pages is a different quote. Say so before you promise the demo price. The prompt already asks for a single marketing site, not a store backend.",
      },
      {
        h: "Keep the yes small",
        p: "The first reply you want is interest, not a signed invoice. After YES, walk through the demo, confirm the price, and agree what the owner must supply: photos, hours, and services. Payment happens outside this tool. Mark the lead Won only when that conversation is actually closed.",
      },
    ],
  },
] as const;

export function playbookBySlug(slug: string) {
  return PLAYBOOKS.find((p) => p.slug === slug);
}

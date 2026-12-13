import { brand } from "@/lib/brand";

const NICHES = [
  {
    name: "Dentist",
    body: "A search for dentists without websites is a practical start for web design leads. Practices often have ratings, reviews, and a phone number, while the listing still shows no site. A dentist without website near me search is a locality search here: type a place such as Bandra, Mumbai, then review the businesses that come back. The seeded demo uses Bandra dentists, so you can see this niche before a live run.",
  },
  {
    name: "Salon",
    body: "Salons without websites are useful local business leads because owners already sell appointments and repeat visits. A salon without website near me query belongs with a locality, so the list stays small enough to contact. The workspace shows whether a site exists, ranks salons that already have reviews, and drafts a WhatsApp note that names the salon and the missing website.",
  },
  {
    name: "Clinic",
    body: `Clinics without websites are often local practices that patients already trust. The listing can include the address, phone, rating, and reviews even when the website field is empty. ${brand.name} keeps that detail, writes the biggest gap, and places a missing site ahead of a clinic that already has a complete page.`,
  },
  {
    name: "Spa",
    body: "Spas without websites can be strong local business leads when reviews already describe the service. A spa may take bookings by phone or WhatsApp and still have no page for services, hours, or booking. The tool records the gap, shows a sales estimate from reviews and website presence, and leaves the demo prompt and the note for you to send.",
  },
  {
    name: "Gym",
    body: `Gyms without websites often depend on walk-ins, calls, and local reputation. A gym without website near me search works best inside one neighbourhood. ${brand.name} ranks gyms by the website gap, reviews, rating, and whether a phone or WhatsApp number is available, then drafts a note that names the gym, the city, and the gap.`,
  },
  {
    name: "Restaurant",
    body: "Restaurants without websites still appear on maps with ratings, photos, and review counts. A restaurant without website near me search finds local listings diners already check before they visit. The workspace audits the missing or weak site, ranks who is worth the work, and drafts a WhatsApp note that mentions the restaurant and the reviews.",
  },
  {
    name: "Cafe",
    body: "Cafes without websites are often small local businesses with reviews and no page of their own. A cafe without website near me search should stay tied to a locality, so the note can mention the neighbourhood. The pipeline finds the listing, checks the website gap, ranks the lead, prepares a demo prompt, and drafts the note in Hinglish or English.",
  },
  {
    name: "Lawyer",
    body: "Lawyers without websites may still have a public listing, a phone number, and reviews from past clients. Those are local business leads where trust matters. The audit points at the missing or weak site, and the score helps you decide which practice to contact first. Nothing is sent automatically, so you review the draft before WhatsApp, email, or Instagram opens.",
  },
  {
    name: "Doctor",
    body: `Doctors without websites can have strong ratings and still leave patients without a clear page for hours, location, or contact. ${brand.name} finds those listings for the niche and city you enter, then shows the gap in plain language. Keep the first message about the practice and the free demo, and discuss a price only after the owner has seen it.`,
  },
  {
    name: "Coaching",
    body: "Coaching institutes without websites often rely on calls, walk-ins, and word of mouth. Parents and students may still check reviews before they visit, which makes a missing website a visible gap. The tool lists these businesses for a city, ranks the ones with reviews and a weak or missing site, and drafts a first note.",
  },
];

export function HomeSeoArticle() {
  return (
    <section id="guide" className="mx-auto max-w-[68ch] px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">Guide</p>
      <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">
        How to find businesses without websites
      </h2>
      <div className="mt-5 space-y-4 text-base leading-[1.6] text-[var(--body)]">
        <p>
          {brand.name} helps freelancers find businesses without websites, then turn those listings into a demo and a message they can send. The work starts with a niche and a city. A live run searches public Google Maps listings and brings back the name, category, address, phone, rating, review count, and whether a website is listed. Those details are the starting point for no website leads.
        </p>
        <p>
          Searches for businesses without websites near me, or businesses near me without website, usually want a local list. This tool uses a locality you type, such as Bandra, Mumbai. A tighter place keeps the map readable and makes the first message more personal. After one neighbourhood, the same niche can be run again nearby.
        </p>
        <p>
          If you want a list of businesses without websites, the scrape step is where that list begins. Each result shows the public contact details and the website field when one exists. A business without website is easier to judge beside its rating and reviews. Local businesses without websites are the usual target, because the owner may already have trust and still have no page for a customer.
        </p>
        <p>
          The phrases business without website and businesses without a website describe the same gap. {brand.name} audits the lead, writes one biggest-gap sentence, and ranks businesses with proof and a weak or missing site first. That ranked list is the website leads finder step: it shows who is worth a demo before you spend time building one.
        </p>
        <p>
          For a designer, these results are web design leads and local business leads. Small business lead generation here means a short list for one niche and one city. The score uses the website gap, reviews, rating, recency, and whether a phone, WhatsApp number, or email is available. The ten named niches receive a higher industry-fit score. Other niches can still be searched and still receive listing details and a score.
        </p>
        <p>
          How to get web design clients with this product is a sequence: find the businesses, audit the gap, rank the list, build a demo prompt, and draft the outreach. Build writes a prompt for Lovable, Bolt, Claude Code, or Codex, and shows a preview. Hosting stays with you. Outreach can be Hinglish or English, for WhatsApp, email, or Instagram, with a first note and a day-3 follow-up that you send yourself.
        </p>
        <p>
          Without an Apify token, the app uses the seeded Bandra dentist run. With a token, a live search can use the niche you enter, including niches outside those ten. If a live search fails, the app falls back to that dental sample. The rupee figure on an audit is a sales estimate from reviews and website presence, not measured revenue.
        </p>
      </div>

      <h2 className="mt-12 font-display text-[clamp(1.75rem,3vw,2.25rem)] text-[var(--ink)]">
        Finding leads in each niche
      </h2>
      <p className="mt-4 text-base leading-[1.6] text-[var(--body)]">
        The same pipeline works across the niches this product is built for. The difference is the search term and the way the first message names the business. Each niche below is a starting point for local businesses without websites in one city.
      </p>
      <div className="mt-8 space-y-8">
        {NICHES.map((niche) => (
          <article key={niche.name}>
            <h3 className="font-display text-2xl text-[var(--ink)]">{niche.name}</h3>
            <p className="mt-2 text-base leading-[1.6] text-[var(--body)]">{niche.body}</p>
          </article>
        ))}
      </div>

      <h2 className="mt-12 font-display text-[clamp(1.75rem,3vw,2.25rem)] text-[var(--ink)]">
        From a local search to a note you can send
      </h2>
      <div className="mt-4 space-y-4 text-base leading-[1.6] text-[var(--body)]">
        <p>
          A useful search stays specific. Choose one niche, one locality, and a count you can review. Start with businesses that already have reviews, write the first message around the name, city, rating, and website gap, and offer the demo before any price. That is how to find businesses without websites.
        </p>
      </div>
    </section>
  );
}

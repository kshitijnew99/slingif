import { convertInrEstimate, formatMoney, formatOfferPrice, inferLeadCurrency, normalizeOfferCurrency } from "./currency";
import type { RankedLead, OutreachChannel, OutreachLanguage } from "./types";

export type OutreachOptions = {
  offerPrice?: number | null;
  offerCurrency?: string | null;
  senderName?: string | null;
  demoUrl?: string | null;
};

function resolveDemoUrl(raw: string | null | undefined): string {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (trimmed && /^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) return trimmed;
  return "[your-demo-link]";
}

export function buildOutreach(
  l: RankedLead,
  channel: OutreachChannel,
  lang: OutreachLanguage,
  options?: OutreachOptions,
): { first: string; followUp: string } {
  const ownerName = l.name.includes("Dr.") ? l.name.split(",")[0].replace(/['s].*/, "").trim() : "there";
  const niche = l.category.toLowerCase();
  const reviews = l.reviewsCount ?? 0;
  const rating = l.rating ?? 4.5;
  const demoUrl = resolveDemoUrl(options?.demoUrl);
  const fallbackCurrency = normalizeOfferCurrency(options?.offerCurrency, lang);
  const estCurrency = inferLeadCurrency(l, fallbackCurrency);
  const formattedOffer = formatOfferPrice(options?.offerPrice, fallbackCurrency);
  const estImpact = formatMoney(convertInrEstimate(l.audit.estLostRevenuePerMonth, estCurrency), estCurrency);
  const senderSignOff = options?.senderName?.trim() || "[Your Name]";

  if (lang === "hinglish") {
    if (channel === "whatsapp") {
      return {
        first: `Hi ${ownerName} 👋

${l.city} mein ${niche} options dekh raha tha aur aapki ${l.name} sabse top ratings mein aayi — ${rating}★ aur ${reviews}+ reviews 🔥

Ek baat noticed ki: ${l.audit.biggestGap}

Iska ek solution banaya hai — aapke business ke liye ek FREE website demo bana di hai. WhatsApp booking, Google reviews, services, sab ready.

Live demo dekhiye (30 seconds):
${demoUrl}

Pasand aaye toh launch karwa denge. Nahi toh no problem — demo aapke paas free hi rahega.

Reply karein "YES" agar interested?`,
        followUp: `Hi ${ownerName}, kal jo demo bheja tha — dekha aapne?

Quick recap: ${l.audit.biggestGap.split(".")[0]}.

Iska monthly impact roughly ${estImpact} hai (sales estimate, Google review count ke basis pe).

Demo abhi bhi live hai:
${demoUrl}

5 minute call kar sakte hain to walk through? Bas batao kab free ho.`,
      };
    }
    if (channel === "email") {
      const offerLine = formattedOffer
        ? `30 seconds lagega dekhne mein. Pasand aaye toh launch karwa denge — full price ${formattedOffer} (one-time), zero monthly fees.`
        : `30 seconds lagega dekhne mein. Pasand aaye toh launch karwa denge — simple one-time price, zero monthly fees.`;
      return {
        first: `Subject: Aapki ${l.name} ke liye ek website demo (free, 30 sec dekhiye)

Hi ${ownerName},

${l.city} mein ${niche} services research kar raha tha. ${l.name} top results mein aayi — ${rating}★, ${reviews}+ reviews.

Lekin ek gap noticed kiya: ${l.audit.biggestGap}

Aapke business ke liye ek live website demo banayi hai. Saari information already filled in — services, location, WhatsApp booking, Google reviews integration.

Demo: ${demoUrl}

${offerLine}

Reply with "YES" agar interested ho, ya "NO" agar relevant nahi — dono works.

Best,
${senderSignOff}`,
        followUp: `Subject: Re: ${l.name} website demo

Hi ${ownerName},

Pichli email pe quick check-in. Demo abhi bhi live hai: ${demoUrl}

Conservative sales estimate: ${l.audit.biggestGap.split(".")[0].toLowerCase()} costs around ${estImpact}/month in missed bookings.

Worth a 5-min call?

Best,
${senderSignOff}`,
      };
    }
    return {
      first: `Hi! 🙏 ${l.name} ke liye ek website demo banayi hai — ${l.audit.biggestGap} solve karne ke liye. ${demoUrl} pe live preview. Pasand aaye toh DM!`,
      followUp: `Hey, kal jo website demo bheja tha — koi feedback? Demo: ${demoUrl} | 5 min call set kar sakte hain?`,
    };
  }

  if (channel === "whatsapp") {
    return {
      first: `Hi ${ownerName} 👋

Was researching ${niche} businesses in ${l.city} and ${l.name} stood out — ${rating}★ with ${reviews}+ Google reviews.

Spotted one gap though: ${l.audit.biggestGap}

So I built you a free website demo with WhatsApp booking, Google reviews integration, and services. All pre-filled with your info.

30-second preview: ${demoUrl}

If you like it, we launch it. If not, the demo is yours to keep — free.

Reply "YES" if interested?`,
      followUp: `Hi ${ownerName}, following up on the demo from a couple of days ago: ${demoUrl}

The biggest gap I shared (${l.audit.biggestGap.split(".")[0]}) is a conservative estimate of roughly ${estImpact}/month in missed bookings.

Worth a quick 5-min call to walk through?`,
    };
  }
  if (channel === "email") {
    const offerLine = formattedOffer
      ? `If you like it, launch is ${formattedOffer} one-time, zero monthly. If not, demo is yours.`
      : `If you like it, we can launch it for a simple one-time price with no monthly fee. If not, the demo is yours.`;
    return {
      first: `Subject: Built ${l.name} a website demo — 30 sec preview

Hi ${ownerName},

I was researching ${niche} businesses in ${l.city}. ${l.name} stood out (${rating}★, ${reviews}+ reviews).

But I noticed: ${l.audit.biggestGap}

So I built a free demo website for your business, pre-filled with services, location, WhatsApp booking, and Google reviews.

Demo: ${demoUrl}

${offerLine}

Reply "YES" or "NO" — both work.

Best,
${senderSignOff}`,
      followUp: `Subject: Re: ${l.name} website demo

Hi ${ownerName},

Quick check-in. Demo still live: ${demoUrl}

Conservative sales estimate: the gap above costs around ${estImpact}/month.

5-min call?

Best,
${senderSignOff}`,
    };
  }
  return {
    first: `Hey! Built a website demo for ${l.name} to fix one gap (${l.audit.biggestGap.split(".")[0]}). Preview: ${demoUrl}. DM if interested!`,
    followUp: `Hi! Following up on the demo: ${demoUrl}. 5-min call?`,
  };
}

export function pitchFromFields(input: {
  name: string;
  rating: number;
  reviews: number;
  gap: string;
  language: OutreachLanguage;
}): string {
  const lead: RankedLead = {
    id: "pitch",
    name: input.name || "your business",
    category: "business",
    address: "",
    city: "your city",
    lat: 0,
    lng: 0,
    rating: input.rating,
    reviewsCount: input.reviews,
    audit: {
      leadId: "pitch",
      pageSpeedScore: 0,
      hasWebsite: false,
      mobileFriendly: false,
      https: false,
      hasSchema: false,
      loadTimeMs: 0,
      gaps: [],
      biggestGap: input.gap || "the current website gap",
      estLostRevenuePerMonth: 0,
    },
    score: 0,
    scoreBreakdown: { noOrBadSite: 0, reviewVolume: 0, rating: 0, recency: 0, reachable: 0, industryFit: 0 },
  };
  return buildOutreach(lead, "whatsapp", input.language).first;
}

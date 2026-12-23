export const CURRENCY_OPTIONS = [
  { code: "INR", label: "INR (₹)", locale: "en-IN", example: "12000" },
  { code: "USD", label: "USD ($)", locale: "en-US", example: "500" },
  { code: "EUR", label: "EUR (€)", locale: "en-IE", example: "500" },
  { code: "GBP", label: "GBP (£)", locale: "en-GB", example: "450" },
  { code: "AED", label: "AED", locale: "en-AE", example: "1800" },
  { code: "AUD", label: "AUD (A$)", locale: "en-US", example: "750" },
  { code: "CAD", label: "CAD (CA$)", locale: "en-US", example: "700" },
  { code: "SGD", label: "SGD (S$)", locale: "en-SG", example: "650" },
  { code: "BRL", label: "BRL (R$)", locale: "pt-BR", example: "2500" },
  { code: "JPY", label: "JPY (¥)", locale: "ja-JP", example: "75000" },
  { code: "KRW", label: "KRW (₩)", locale: "ko-KR", example: "700000" },
] as const;

export type OfferCurrency = (typeof CURRENCY_OPTIONS)[number]["code"];

const VALID_CURRENCIES = new Set<string>(CURRENCY_OPTIONS.map((c) => c.code));

const CURRENCY_META: Record<OfferCurrency, (typeof CURRENCY_OPTIONS)[number]> = Object.fromEntries(
  CURRENCY_OPTIONS.map((c) => [c.code, c]),
) as Record<OfferCurrency, (typeof CURRENCY_OPTIONS)[number]>;

/** Approximate INR per 1 unit of currency for realistic display conversion of INR-calibrated estimates. */
const INR_PER_UNIT: Record<OfferCurrency, number> = {
  INR: 1,
  USD: 85,
  EUR: 92,
  GBP: 108,
  AED: 23,
  AUD: 55,
  CAD: 61,
  SGD: 63,
  BRL: 15,
  JPY: 0.56,
  KRW: 0.06,
};

export function convertInrEstimate(inrAmount: number, currency: OfferCurrency = "USD"): number {
  const safe = Number.isFinite(inrAmount) ? Math.max(0, inrAmount) : 0;
  if (currency === "INR") return Math.round(safe);
  const rate = INR_PER_UNIT[currency] ?? 85;
  const converted = safe / rate;
  if (converted >= 10000) return Math.round(converted / 1000) * 1000;
  if (converted >= 1000) return Math.round(converted / 100) * 100;
  return Math.max(50, Math.round(converted / 50) * 50);
}

const CANADA_PLACE_RE = /\b(canada|toronto|vancouver|montreal|calgary|ottawa|edmonton|winnipeg)\b|,\s*(?:on|bc|qc|ab)\b/i;

export function inferLeadCurrency(
  lead: { phone?: string; whatsapp?: string; city?: string; address?: string },
  fallback: OfferCurrency = "USD",
): OfferCurrency {
  const rawPhone = (lead.phone || lead.whatsapp || "").trim();
  const compactPhone = rawPhone.replace(/[\s()-]/g, "");
  const place = `${lead.city ?? ""} ${lead.address ?? ""}`;

  if (compactPhone.startsWith("+91")) return "INR";
  if (compactPhone.startsWith("+971")) return "AED";
  if (compactPhone.startsWith("+65")) return "SGD";
  if (compactPhone.startsWith("+44")) return "GBP";
  if (compactPhone.startsWith("+61")) return "AUD";
  if (compactPhone.startsWith("+55")) return "BRL";
  if (compactPhone.startsWith("+81")) return "JPY";
  if (compactPhone.startsWith("+82")) return "KRW";
  if (/^\+(33|49|39|34|31|351|353|32|43|358)/.test(compactPhone)) return "EUR";
  if (compactPhone.startsWith("+1") || /^\(\d{3}\)\s*\d{3}[-\s]\d{4}$/.test(rawPhone)) {
    return CANADA_PLACE_RE.test(place) ? "CAD" : "USD";
  }

  if (
    /\b(india|mumbai|delhi|new delhi|lucknow|bengaluru|bangalore|hyderabad|pune|chennai|kolkata|ahmedabad|jaipur|surat|kanpur|nagpur|indore|bhopal|patna|vadodara|ludhiana|agra|nashik|kochi|chandigarh|noida|gurgaon|gurugram|bandra|maharashtra|uttar pradesh|karnataka|tamil nadu|gujarat|rajasthan)\b/i.test(
      place,
    )
  ) {
    return "INR";
  }
  if (/\b(usa|united states|new york|nyc|los angeles|chicago|houston|miami|san francisco|seattle|austin|boston|brooklyn|manhattan|texas|california|florida)\b/i.test(place)) {
    return "USD";
  }
  if (/\b(uk|united kingdom|england|london|manchester|birmingham|edinburgh)\b/i.test(place)) return "GBP";
  if (/\b(france|paris|germany|berlin|munich|spain|madrid|barcelona|italy|rome|milan|netherlands|amsterdam|dublin|lisbon|europe)\b/i.test(place)) return "EUR";
  if (/\b(uae|dubai|abu dhabi|sharjah)\b/i.test(place)) return "AED";
  if (/\b(australia|sydney|melbourne|brisbane|perth)\b/i.test(place)) return "AUD";
  if (CANADA_PLACE_RE.test(place)) return "CAD";
  if (/\bsingapore\b/i.test(place)) return "SGD";
  if (/\b(brazil|brasil|sao paulo|são paulo|rio de janeiro)\b/i.test(place)) return "BRL";
  if (/\b(japan|tokyo|osaka|kyoto)\b/i.test(place)) return "JPY";
  if (/\b(korea|seoul|busan)\b/i.test(place)) return "KRW";

  return fallback;
}

export function formatLeadEstimate(
  inrAmount: number,
  lead: { phone?: string; whatsapp?: string; city?: string; address?: string },
  fallback: OfferCurrency = "USD",
): string {
  const currency = inferLeadCurrency(lead, fallback);
  return formatMoney(convertInrEstimate(inrAmount, currency), currency);
}

export function isOfferCurrency(value: unknown): value is OfferCurrency {
  return typeof value === "string" && VALID_CURRENCIES.has(value.toUpperCase());
}

export function normalizeOfferCurrency(value: unknown, fallbackLanguage?: "hinglish" | "english"): OfferCurrency {
  if (typeof value === "string") {
    const upper = value.trim().toUpperCase();
    if (VALID_CURRENCIES.has(upper)) return upper as OfferCurrency;
  }
  return defaultCurrencyForLanguage(fallbackLanguage);
}

export function defaultCurrencyForLanguage(language?: "hinglish" | "english"): OfferCurrency {
  return language === "hinglish" ? "INR" : "USD";
}

export function currencyExample(currency: OfferCurrency): string {
  return CURRENCY_META[currency]?.example ?? "500";
}

export function formatMoney(amount: number, currency: OfferCurrency = "USD", localeOverride?: string): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD;
  const locale = localeOverride ?? meta.locale;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: meta.code,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    return `${meta.code} ${safeAmount.toLocaleString("en-US")}`;
  }
}

export function formatOfferPrice(offerPrice?: number | null, offerCurrency?: unknown): string | null {
  if (typeof offerPrice !== "number" || !Number.isFinite(offerPrice) || offerPrice <= 0) {
    return null;
  }
  const currency = normalizeOfferCurrency(offerCurrency, "english");
  return formatMoney(offerPrice, currency);
}

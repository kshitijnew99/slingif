#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const STYLES_DIR = path.join(ROOT_DIR, "design-styles");
const APP_DATA_PATH = path.join(ROOT_DIR, "app", "data", "design-styles.json");

const INDEX_URL = "https://opendesignmd.com/api/designs.json";
const RAW_BASE_URL = "https://opendesignmd.com/designs";
const REQUEST_DELAY_MS = 600;

const MIT_NOTICE_BLOCK = `<!--
MIT License
Copyright (c) 2026 Fudge
Copyright (c) 2026 VoltAgent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
-->`;

const ATTRIBUTION_MD = `# Attribution & License

The curated design system guides in this directory were adapted and de-branded from the OpenDesignMD library (\`https://opendesignmd.com/\`). All third-party brand names, trademarks, domains, and proprietary font references have been removed or replaced with open Google Fonts equivalents for clean, brand-neutral local business styling.

## MIT License

Copyright (c) 2026 Fudge
Copyright (c) 2026 VoltAgent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

// 60 curated styles: 52 light mode + 8 dark mode (13.3% dark), spanning all 10 Slingif niches.
// Source slugs are used ONLY here during offline curation and never written to output files.
const CURATED_SPECS = [
  // Healthcare, Dental, Clinic, Doctor & Wellness (16 light)
  { slug: "daylight-health", id: "warm-botanical", name: "Warm Botanical", niches: ["Spa", "Clinic", "Salon"], moodTags: ["warm", "botanical", "editorial", "calm"], mode: "light", brandTerms: ["Daylight Health", "Daylight"] },
  { slug: "vibrantpractice", id: "sunlit-practice", name: "Sunlit Practice", niches: ["Clinic", "Doctor", "Dentist"], moodTags: ["warm", "editorial", "reassuring", "serif"], mode: "light", brandTerms: ["Vibrant Practice"] },
  { slug: "humantouch", id: "soft-touch-care", name: "Soft Touch Care", niches: ["Spa", "Clinic", "Doctor"], moodTags: ["warm", "human", "gentle", "editorial"], mode: "light", brandTerms: ["Human Touch"] },
  { slug: "empirical-health", id: "crisp-clinical", name: "Crisp Clinical", niches: ["Doctor", "Clinic", "Dentist"], moodTags: ["clinical", "clean", "trustworthy", "modern"], mode: "light", brandTerms: ["Empirical Health", "Empirical"] },
  { slug: "oasishealth-app", id: "calm-oasis", name: "Calm Oasis", niches: ["Dentist", "Clinic", "Spa"], moodTags: ["calm", "minimal", "serene", "clean"], mode: "light", brandTerms: ["Oasis Health"] },
  { slug: "trymeasured", id: "measured-care", name: "Measured Care", niches: ["Clinic", "Doctor", "Coaching"], moodTags: ["clinical", "sky", "rounded", "approachable"], mode: "light", brandTerms: ["trymeasured"] },
  { slug: "samaritans-org", id: "gentle-support", name: "Gentle Support", niches: ["Clinic", "Coaching", "Doctor"], moodTags: ["reassuring", "warm", "green", "accessible"], mode: "light", brandTerms: ["The Samaritans", "Samaritans"] },
  { slug: "ouraring", id: "linen-wellness", name: "Linen Wellness", niches: ["Spa", "Clinic", "Salon"], moodTags: ["linen", "editorial", "wellness", "serif"], mode: "light", brandTerms: ["Oura Ring", "Oura Advisor", "Oura", "ouraring", "Gen 3", "Gen 4"] },
  { slug: "drinkag1", id: "fresh-botanical", name: "Fresh Botanical", niches: ["Clinic", "Spa", "Gym"], moodTags: ["botanical", "crisp", "emerald", "editorial"], mode: "light", brandTerms: ["Drink AG1", "Athletic Greens", "AG1", "drinkag1"] },
  { slug: "qoves", id: "precision-facial", name: "Precision Facial", niches: ["Dentist", "Salon", "Clinic"], moodTags: ["clinical", "precision", "minimal", "clean"], mode: "light", brandTerms: ["QOVES", "Qoves"] },
  { slug: "ente", id: "clear-haven", name: "Clear Haven", niches: ["Dentist", "Clinic", "Doctor"], moodTags: ["calm", "clean", "trustworthy", "rounded"], mode: "light", brandTerms: ["Ente Photos", "Ente"] },
  { slug: "gofundme", id: "fresh-meadow", name: "Fresh Meadow", niches: ["Clinic", "Coaching", "Spa"], moodTags: ["warm", "emerald", "friendly", "rounded"], mode: "light", brandTerms: ["GoFundMe"] },
  { slug: "wise", id: "mint-ledger", name: "Mint Ledger", niches: ["Dentist", "Coaching", "Lawyer"], moodTags: ["fresh", "mint", "bold", "crisp"], mode: "light", brandTerms: ["TransferWise", "Wise"] },
  { slug: "lloydsbank", id: "forest-trust", name: "Forest Trust", niches: ["Doctor", "Lawyer", "Clinic"], moodTags: ["heritage", "green", "trustworthy", "structured"], mode: "light", brandTerms: ["Lloyds Bank", "Lloyds"] },
  { slug: "airtable", id: "clean-slate", name: "Clean Slate", niches: ["Dentist", "Clinic", "Lawyer"], moodTags: ["clean", "structured", "editorial", "crisp"], mode: "light", brandTerms: ["Airtable"] },
  { slug: "contra", id: "open-sky", name: "Open Sky", niches: ["Dentist", "Coaching", "Salon"], moodTags: ["airy", "minimal", "rounded", "bright"], mode: "light", brandTerms: ["Contra"] },

  // Salon, Spa, Boutique & Hospitality (16 light)
  { slug: "allbirds", id: "natural-linen", name: "Natural Linen", niches: ["Salon", "Spa", "Cafe"], moodTags: ["warm", "linen", "natural", "serif"], mode: "light", brandTerms: ["Allbirds", "Tree Runner", "Wool Runner"] },
  { slug: "rains", id: "nordic-mist", name: "Nordic Mist", niches: ["Salon", "Spa", "Cafe"], moodTags: ["scandinavian", "minimal", "neutral", "clean"], mode: "light", brandTerms: ["RAINS", "Rains"] },
  { slug: "tentree", id: "earth-canopy", name: "Earth Canopy", niches: ["Spa", "Cafe", "Restaurant"], moodTags: ["earthy", "warm", "organic", "calm"], mode: "light", brandTerms: ["Tentree", "tentree"] },
  { slug: "dedcool", id: "bare-atelier", name: "Bare Atelier", niches: ["Salon", "Spa"], moodTags: ["minimal", "atelier", "bold", "modern"], mode: "light", brandTerms: ["DedCool", "Dedcool"] },
  { slug: "northendboutique", id: "sage-boutique", name: "Sage Boutique", niches: ["Salon", "Spa", "Cafe"], moodTags: ["sage", "refined", "warm", "editorial"], mode: "light", brandTerms: ["North End Boutique", "North End"] },
  { slug: "durup", id: "loom-atelier", name: "Loom Atelier", niches: ["Spa", "Salon", "Restaurant"], moodTags: ["craft", "warm", "minimal", "tactile"], mode: "light", brandTerms: ["Durup"] },
  { slug: "curated-supply", id: "gallery-neutral", name: "Gallery Neutral", niches: ["Salon", "Cafe", "Restaurant"], moodTags: ["neutral", "gallery", "quiet", "clean"], mode: "light", brandTerms: ["Curated Supply"] },
  { slug: "celesteduffy", id: "porcelain-rose", name: "Porcelain Rose", niches: ["Salon", "Spa"], moodTags: ["editorial", "rose", "serif", "artful"], mode: "light", brandTerms: ["Celeste Duffy", "Celeste"] },
  { slug: "tandem-net", id: "honeyed-serif", name: "Honeyed Serif", niches: ["Cafe", "Salon", "Coaching"], moodTags: ["warm", "honey", "serif", "inviting"], mode: "light", brandTerms: ["Tandem"] },
  { slug: "izipizi", id: "sunlit-frame", name: "Sunlit Frame", niches: ["Salon", "Cafe", "Dentist"], moodTags: ["playful", "sunlit", "warm", "bold"], mode: "light", brandTerms: ["IZIPIZI", "Izipizi"] },
  { slug: "jamm-co", id: "blush-studio", name: "Blush Studio", niches: ["Salon", "Spa", "Coaching"], moodTags: ["blush", "high-contrast", "editorial", "modern"], mode: "light", brandTerms: ["Jamm", "Julie Soudanne"] },
  { slug: "mymind", id: "warm-paper", name: "Warm Paper", niches: ["Spa", "Salon", "Coaching"], moodTags: ["calm", "paper", "coral", "serif"], mode: "light", brandTerms: ["mymind", "Mymind"] },
  { slug: "starbucks", id: "roast-and-reserve", name: "Roast & Reserve", niches: ["Cafe", "Restaurant"], moodTags: ["warm", "coffee", "emerald", "classic"], mode: "light", brandTerms: ["Starbucks", "Frappuccino", "Siren"] },
  { slug: "banjos-com-au", id: "artisan-bakery", name: "Artisan Bakery", niches: ["Cafe", "Restaurant"], moodTags: ["warm", "bakery", "inviting", "local"], mode: "light", brandTerms: ["Banjo's Bakery Cafe", "Banjo's", "Banjos"] },
  { slug: "etsy", id: "craft-market", name: "Craft Market", niches: ["Cafe", "Restaurant", "Salon"], moodTags: ["craft", "terracotta", "warm", "serif"], mode: "light", brandTerms: ["Etsy"] },
  { slug: "airbnb", id: "warm-hearth", name: "Warm Hearth", niches: ["Restaurant", "Cafe", "Spa"], moodTags: ["warm", "hospitality", "rounded", "coral"], mode: "light", brandTerms: ["Airbnb, Inc.", "Airbnb", "Bélo", "Belo"] },

  // Cafe, Restaurant & Editorial Craft (10 light)
  { slug: "buymeacoffee", id: "sunlit-cafe", name: "Sunlit Cafe", niches: ["Cafe", "Restaurant", "Coaching"], moodTags: ["warm", "sunlit", "friendly", "rounded"], mode: "light", brandTerms: ["Buy Me a Coffee", "BuyMeACoffee"] },
  { slug: "ramen-haus", id: "split-bistro", name: "Split Bistro", niches: ["Restaurant", "Cafe", "Salon"], moodTags: ["bistro", "split", "warm", "gallery"], mode: "light", brandTerms: ["RamenHaus", "Ramen Haus"] },
  { slug: "checkout-rabbit-tech", id: "amber-counter", name: "Amber Counter", niches: ["Cafe", "Restaurant"], moodTags: ["amber", "warm", "understated", "serif"], mode: "light", brandTerms: ["The Rabbit checkout", "Rabbit checkout", "Rabbit"] },
  { slug: "c82-net", id: "botanical-folio", name: "Botanical Folio", niches: ["Restaurant", "Spa", "Cafe"], moodTags: ["parchment", "botanical", "folio", "warm"], mode: "light", brandTerms: ["Naturalist’s Library", "Naturalist's Library", "Nicholas Rougeux", "c82"] },
  { slug: "icelandreview", id: "nordic-press", name: "Nordic Press", niches: ["Restaurant", "Lawyer", "Cafe"], moodTags: ["editorial", "crisp", "nordic", "restrained"], mode: "light", brandTerms: ["Iceland Review"] },
  { slug: "ashmolean-org", id: "museum-ivory", name: "Museum Ivory", niches: ["Restaurant", "Lawyer", "Spa"], moodTags: ["classical", "ivory", "high-contrast", "warm"], mode: "light", brandTerms: ["Ashmolean", "Oxford"] },
  { slug: "medium", id: "quiet-ink", name: "Quiet Ink", niches: ["Coaching", "Lawyer", "Cafe"], moodTags: ["editorial", "calm", "serif", "reading"], mode: "light", brandTerms: ["Medium"] },
  { slug: "fable-co", id: "storybook-slate", name: "Storybook Slate", niches: ["Cafe", "Coaching", "Salon"], moodTags: ["warm", "bookish", "calm", "serif"], mode: "light", brandTerms: ["Fable"] },
  { slug: "sweetshop-app", id: "pastel-confection", name: "Pastel Confection", niches: ["Cafe", "Salon"], moodTags: ["playful", "pastel", "sweet", "rounded"], mode: "light", brandTerms: ["Sweet Shop", "Sweetshop"] },
  { slug: "clubhouse", id: "warm-poster", name: "Warm Poster", niches: ["Cafe", "Gym", "Coaching"], moodTags: ["poster", "warm", "bold", "cream"], mode: "light", brandTerms: ["Clubhouse"] },

  // Lawyer, Doctor, Advisory & Coaching (10 light)
  { slug: "brynmawr-edu", id: "heritage-serif", name: "Heritage Serif", niches: ["Lawyer", "Doctor", "Coaching"], moodTags: ["heritage", "academic", "serif", "authoritative"], mode: "light", brandTerms: ["Bryn Mawr College", "Bryn Mawr"] },
  { slug: "ergo-org", id: "scholarly-paper", name: "Scholarly Paper", niches: ["Lawyer", "Coaching", "Doctor"], moodTags: ["scholarly", "warm", "serif", "quiet"], mode: "light", brandTerms: ["Ergo"] },
  { slug: "jstor-org", id: "archival-crimson", name: "Archival Crimson", niches: ["Lawyer", "Doctor"], moodTags: ["authoritative", "archival", "crimson", "serif"], mode: "light", brandTerms: ["JSTOR", "ITHAKA"] },
  { slug: "mellow-io", id: "teal-counsel", name: "Teal Counsel", niches: ["Lawyer", "Coaching", "Clinic"], moodTags: ["refined", "teal", "editorial", "serif"], mode: "light", brandTerms: ["Mellow"] },
  { slug: "range", id: "gilded-advisory", name: "Gilded Advisory", niches: ["Lawyer", "Coaching"], moodTags: ["advisory", "warm", "gold", "trustworthy"], mode: "light", brandTerms: ["Range"] },
  { slug: "lead-bank", id: "civic-slate", name: "Civic Slate", niches: ["Lawyer", "Doctor", "Dentist"], moodTags: ["institutional", "calm", "slate", "authoritative"], mode: "light", brandTerms: ["Lead Bank"] },
  { slug: "pentagram", id: "minimal-swiss", name: "Minimal Swiss", niches: ["Lawyer", "Salon", "Restaurant"], moodTags: ["swiss", "minimal", "gallery", "monochrome"], mode: "light", brandTerms: ["Pentagram"] },
  { slug: "helenazhang", id: "monochrome-serif", name: "Monochrome Serif", niches: ["Lawyer", "Salon", "Coaching"], moodTags: ["monochrome", "editorial", "serif", "restrained"], mode: "light", brandTerms: ["Helena Zhang", "Helena"] },
  { slug: "antler-co", id: "royal-counsel", name: "Royal Counsel", niches: ["Lawyer", "Coaching"], moodTags: ["bold", "crimson", "editorial", "authoritative"], mode: "light", brandTerms: ["Antler"] },
  { slug: "speak", id: "bright-mentor", name: "Bright Mentor", niches: ["Coaching", "Dentist", "Clinic"], moodTags: ["confident", "warm", "cobalt", "rounded"], mode: "light", brandTerms: ["Speak"] },

  // Dark Mode Styles: Gyms, Cafes, Salons, Restaurants/Bars (8 dark = 13.3%)
  { slug: "superpower", id: "dark-vitality", name: "Dark Vitality", niches: ["Gym", "Clinic", "Coaching"], moodTags: ["dark", "vitality", "obsidian", "high-contrast"], mode: "dark", brandTerms: ["Superpower"] },
  { slug: "quantumbody-io", id: "obsidian-pulse", name: "Obsidian Pulse", niches: ["Gym", "Spa", "Coaching"], moodTags: ["dark", "amber", "athletic", "sleek"], mode: "dark", brandTerms: ["Quantum Body", "QuantumBody"] },
  { slug: "frame-work", id: "dark-iron", name: "Dark Iron", niches: ["Gym", "Coaching"], moodTags: ["dark", "industrial", "bold", "ember"], mode: "dark", brandTerms: ["Framework", "Laptop 13", "Laptop 16"] },
  { slug: "davidprotein", id: "contrast-iron", name: "Contrast Iron", niches: ["Gym", "Coaching"], moodTags: ["dark", "contrast", "athletic", "editorial"], mode: "dark", brandTerms: ["David Protein", "Peter Attia"] },
  { slug: "vaultandzn", id: "midnight-velvet", name: "Midnight Velvet", niches: ["Salon", "Restaurant", "Spa"], moodTags: ["dark", "luxury", "gallery", "velvet"], mode: "dark", brandTerms: ["Vault andzn", "andzn"] },
  { slug: "almost-pearfect", id: "noir-poster", name: "Noir Poster", niches: ["Restaurant", "Salon", "Cafe"], moodTags: ["dark", "noir", "poster", "editorial"], mode: "dark", brandTerms: ["Almost Pearfect"] },
  { slug: "crescenzi-co", id: "crimson-noir", name: "Crimson Noir", niches: ["Restaurant", "Gym", "Salon"], moodTags: ["dark", "crimson", "dramatic", "minimal"], mode: "dark", brandTerms: ["Crescenzi Co", "Crescenzi", "Erik Kennedy"] },
  { slug: "periplus-app", id: "espresso-lounge", name: "Espresso Lounge", niches: ["Cafe", "Restaurant", "Coaching"], moodTags: ["dark", "espresso", "warm", "serif"], mode: "dark", brandTerms: ["Periplus"] },
];

// Proprietary & brand font -> Google Fonts equivalent mapping (applied BEFORE brand-term scrubbing!)
const FONT_EQUIVALENTS = [
  [/\bBy\s+Francois\s+Rappo(?:-\d+)?\b/gi, "Instrument Serif"],
  [/\bBy\s+Matthieu\s+Cortat\b/gi, "Cormorant Garamond"],
  [/\bBy\s+Laurenz\s+Brunner(?:-\d+)?\b/gi, "Plus Jakarta Sans"],
  [/\bBy\s+Goran\s+Soderstrom(?:-\d+)?\b/gi, "Plus Jakarta Sans"],
  [/\bBy\s+Johannes\s+Breyer[\s\S]{0,60}?Karamemet\b/gi, "Inter"],
  [/\bBy\s+Teguh\s+Arief(?:-\d+)?\b/gi, "Space Grotesk"],
  [/\bIvy\s*Presto\s*Display(?:-\d+)?\b/gi, "Playfair Display"],
  [/\bCopyright\s+Fort\s+Foundry\s+Llc-Not\s+For\s+Desktop\s+Use\b/gi, "DM Sans"],
  [/\bFont-Copyright\s+2014\s+By\s+Timo\s+Gaessner\s+123\s+Buero\s+All\s+Rights\s+Reserved\b/gi, "DM Sans"],
  [/\bAbc\s*Monument\s*Grotesk\s*Mono\s*Unlicensed\b/gi, "JetBrains Mono"],
  [/\bIt\s+J\s+Gg\s+9\s+Ex-600\b/gi, "Plus Jakarta Sans"],
  [/\bAvenir\s+Lt\s+W\s+0145\s+1475508\b/gi, "Plus Jakarta Sans"],
  [/\bAvenir\s+Ltw\s+0145\s+Book\b/gi, "Plus Jakarta Sans"],
  [/\bAvenir\b/gi, "Plus Jakarta Sans"],
  [/\bFont\s*Awesome\s*6\s*Brands\b/gi, "icon glyphs"],
  [/\bGrenette\s*Pro\b/gi, "Instrument Serif"],
  [/\bEditorial\s*New\b/gi, "Instrument Serif"],
  [/\bPP\s*Editorial\s*Old\b/gi, "Instrument Serif"],
  [/\bSelf\s*Modern\b/gi, "Cormorant Garamond"],
  [/\bTobias\b/gi, "Lora"],
  [/\bGT\s*Super\b/gi, "Playfair Display"],
  [/\bNib\s*Pro\b/gi, "Fraunces"],
  [/\bPP\s*Neue\s*World\b/gi, "Cormorant Garamond"],
  [/\bIvy\s*Mode\b/gi, "Playfair Display"],
  [/\bDunbar\s*Tall\b/gi, "DM Sans"],
  [/\bLander\s*Tall\b/gi, "Playfair Display"],
  [/\bTest\s*Heldane\b/gi, "Source Serif 4"],
  [/\bHeldane\b/gi, "Source Serif 4"],
  [/\bSabon\s*Lt\s*Std\b/gi, "Lora"],
  [/\bSabon\b/gi, "Lora"],
  [/\bTimes\s*New\s*Roman\b/gi, "Lora"],
  [/\bTimes\b/gi, "Lora"],
  [/\bGeorgia\b/gi, "Lora"],
  [/\bCooper\s*Lt\s*Btwxx\s*Light\b/gi, "Fraunces"],
  [/\bCooper\b/gi, "Fraunces"],
  [/\bGuardian\s*Egyptian(?:\s*Web)?\b/gi, "Merriweather"],
  [/\bTrjn\s*Da\s*Vinci\s*70\b/gi, "Cormorant Garamond"],
  [/\bGelica\b/gi, "Fraunces"],
  [/\bTaviraj\b/gi, "Lora"],
  [/\bLibre\s*Baskerville\b/gi, "Libre Baskerville"],
  [/\bInstrument\s*Serif\b/gi, "Instrument Serif"],

  [/\bAirbnb\s*Cereal(?:\s*VF)?\b/gi, "Plus Jakarta Sans"],
  [/\bCircularXXWeb\b/gi, "Plus Jakarta Sans"],
  [/\bCircular\b/gi, "Plus Jakarta Sans"],
  [/\bHaas\s*\/\s*Haas\s*Groot\s*Disp\b/gi, "Inter"],
  [/\bHaas\s*Groot\s*Disp\b/gi, "Inter"],
  [/\bHaas\s*Groot\b/gi, "Inter"],
  [/\bStyrene\s*B(?:\s*Web)?\b/gi, "DM Sans"],
  [/\bDm\s*Sans\s*9\s*Pt\b/gi, "DM Sans"],
  [/\bDM\s*Sans\s*Web\b/gi, "DM Sans"],
  [/\bMerriweather\s*Web\b/gi, "Merriweather"],
  [/\bPP\s*Mori\b/gi, "Plus Jakarta Sans"],
  [/\bPP\s*Neue\s*Montreal\b/gi, "Plus Jakarta Sans"],
  [/\bNeue\s*Montreal\b/gi, "Plus Jakarta Sans"],
  [/\bAkkurat\s*LL\b/gi, "Inter"],
  [/\bAkkurat\s*Mono\b/gi, "JetBrains Mono"],
  [/\bNB\s*International\s*Pro\b/gi, "Space Grotesk"],
  [/\bKlim\s*Type\s*Foundry\b/gi, "DM Sans"],
  [/\bGeograph\b/gi, "Plus Jakarta Sans"],
  [/\bHurme\s*Geometric\s*Sans\s*3\b/gi, "Outfit"],
  [/\bEuropa\s*Gro\s*Nr\s*2\s*Sb\s*Rom\b/gi, "Inter"],
  [/\bEuropa\s*Gro(?:tesk)?\b/gi, "Inter"],
  [/\bUniversal\s*Sans\b/gi, "Inter"],
  [/\bMessina\s*Sans\s*Mono\b/gi, "JetBrains Mono"],
  [/\bFutura\s*Pt\b/gi, "Plus Jakarta Sans"],
  [/\bFutura\b/gi, "Plus Jakarta Sans"],
  [/\bGeist\s*Mono\b/gi, "JetBrains Mono"],
  [/\bGeist\b/gi, "Inter"],
  [/\bGilroy(?:\s*W\s*00)?\b/gi, "Plus Jakarta Sans"],
  [/\bGo\s*Fund\s*Me\s*Sans\b/gi, "Plus Jakarta Sans"],
  [/\bWise\s*Sans\b/gi, "Space Grotesk"],
  [/\bGT\s*Ultra\s*Median\b/gi, "Fraunces"],
  [/\bGT\s*Ultra\b/gi, "Plus Jakarta Sans"],
  [/\bHaas\s*Grotesk\s*Display\b/gi, "Inter"],
  [/\bHaas\s*Grotesk\s*Text\b/gi, "Inter"],
  [/\bNeue\s*Haas\s*Grotesk(?:\s*Pro-55\s*Roman|\s*Display)?\b/gi, "Inter"],
  [/\bNeue\s*Haas\s*Unica\s*W\s*1\s*G\b/gi, "Inter"],
  [/\bGT\s*Standard\s*Vf-S\s*Black\b/gi, "Space Grotesk"],
  [/\bGT\s*Standard\b/gi, "Inter"],
  [/\bGT\s*America\b/gi, "Work Sans"],
  [/\bGT\s*Maru\b/gi, "Nunito"],
  [/\bSöhne\b/gi, "Inter"],
  [/\bSohne\b/gi, "Inter"],
  [/\bProxima\s*Nova\b/gi, "Plus Jakarta Sans"],
  [/\bHelvetica\s*Neue\b/gi, "Inter"],
  [/\bGraphik\s*Cyr(?:\s*Web)?\b/gi, "DM Sans"],
  [/\bGraphik(?:\s*Cyr)?\b/gi, "DM Sans"],
  [/\bSoDo\s*Sans\b/gi, "Plus Jakarta Sans"],
  [/\bLead\s*Sans\b/gi, "DM Sans"],
  [/\bAxiforma\b/gi, "Plus Jakarta Sans"],
  [/\bSatoshi\b/gi, "Plus Jakarta Sans"],
  [/\bGinka\b/gi, "Space Grotesk"],
  [/\bInstrument\s*Sans\b/gi, "Instrument Sans"],
  [/\bSuisse\s*Intl\b/gi, "Inter"],
  [/\bAcumin\s*Concept\b/gi, "Work Sans"],
  [/\bReforesta\s*Medium\b/gi, "Outfit"],
  [/\bMerlo\s*Neue\s*Round\b/gi, "Nunito"],
  [/\bObviously\s*Narw\s*(?:Blck|Bold|Semi)\b/gi, "Space Grotesk"],
  [/\bObviously\b/gi, "Space Grotesk"],
  [/\bIzimagiconfo[a-z0-9]*\b/gi, "Space Grotesk"],
  [/\bF\s*37\s*Zagma\s*Mono\b/gi, "Space Mono"],
  [/\bRigsolid(?:fill|inlinesolo|reverse)\b/gi, "Space Grotesk"],
  [/\bAlegreya\s*Sans\b/gi, "Alegreya Sans"],
  [/\bArial\b/gi, "Inter"],
  [/\bAh\b/g, "Inter"],
  [/\bOnest\b/gi, "Onest"],
  [/\bAlmarai\b/gi, "DM Sans"],
  [/\bTenor\s*Sans\b/gi, "Tenor Sans"],
  [/\bBricolage\s*Grotesque\b/gi, "Bricolage Grotesque"],
  [/\bFigtree\b/gi, "Figtree"],
  [/\bRoboto\s*Mono\b/gi, "JetBrains Mono"],
  [/\bJetBrains\s*Mono\b/gi, "JetBrains Mono"],
  [/-apple-system\b/gi, "Inter"],
  [/\bApplesystem\b/gi, "Inter"],
  [/\bSystem-Sansserif\b/gi, "Inter"],
];

// Additional global third-party brand/foundry names to scrub from all text
const GLOBAL_BRAND_SCRUBS = [
  [/\bColophon\s*Foundry\b/gi, "an independent type foundry"],
  [/\bCommercial\s*Type(?:\s*Inc\.?)?\b/gi, "a digital type studio"],
  [/\bPangram\s*Pangram(?:\s*Foundry)?\b/gi, "a contemporary type studio"],
  [/\bGrilli\s*Type(?:\s*Ag)?\b/gi, "a Swiss type foundry"],
  [/\bThe\s*Ivy\s*Foundry\b/gi, "an editorial type foundry"],
  [/\bIndian\s*Type\s*Foundry\b/gi, "an open type foundry"],
  [/\bLift\s*Type\b/gi, "a contemporary type studio"],
  [/\bKastelov\b/gi, "a geometric type studio"],
  [/\bTokotype\b/gi, "a modern type studio"],
  [/\bNeubau\b/gi, "a Swiss design studio"],
  [/\bDinamo\b/gi, "a European type studio"],
  [/\bJan\s*Maack\b/gi, "type designers"],
  [/\bMathieu\s*Desjardins\b/gi, "type designers"],
  [/\bStefan\s*Gandl\b/gi, "type designers"],
  [/\bGumpita\s*Rahayu\b/gi, "type designers"],
  [/\bGalin\s*Kastelov\b/gi, "type designers"],
  [/\bJonny\s*Pinhorn\b/gi, "type designers"],
  [/\bMikhail\s*Sharanda\b/gi, "type designers"],
  [/\bKacper\s*Zagajewski\b/gi, "type designers"],
  [/\bRasmus\s*Andersson\b/gi, "type designers"],
  [/\bRsms\b/gi, "open-source maintainers"],
  [/\bOpenDesignMD\b/gi, "this design library"],
  [/\bVoltAgent\b/gi, "the maintainers"],
  [/\bShopify\b/gi, "modern commerce"],
  [/\bStripe\b/gi, "modern fintech"],
  [/\bApple\b/gi, "flagship hardware"],
  [/\bGoogle\b/gi, "modern web"],
  [/\bInstagram\b/gi, "social photography"],
  [/\bFigma\b/gi, "modern UI"],
  [/\bLinear\b/gi, "clean precision"],
  [/\bVercel\b/gi, "minimal tech"],
  [/\bFramer\b/gi, "modern web"],
  [/\bWebflow\b/gi, "modern web"],
  [/\bNotion\b/gi, "clean workspace"],
  [/\bCondé\s*Nast\b/gi, "flagship editorial"],
  [/\bNew\s*York\s*Times\b/gi, "editorial press"],
  [/\bBitcoin\s*Ordinals\b/gi, "digital collectibles"],
  [/\bNFTs?\b/g, "featured items"],
  [/\bAnthropic\b/gi, "modern research"],
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseArgs(argv) {
  const args = { cacheDir: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--cache-dir" && argv[i + 1]) {
      args.cacheDir = path.resolve(argv[++i]);
    }
  }
  return args;
}

async function fetchJsonOnce(url, cacheDir) {
  if (cacheDir) {
    const cacheFile = path.join(cacheDir, "designs.json");
    try {
      const cached = await fs.readFile(cacheFile, "utf8");
      return JSON.parse(cached);
    } catch {
      // fall through
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const text = await res.text();
  if (cacheDir) {
    await fs.mkdir(cacheDir, { recursive: true });
    await fs.writeFile(path.join(cacheDir, "designs.json"), text, "utf8");
  }
  return JSON.parse(text);
}

async function fetchRawDesignMd(slug, cacheDir) {
  if (cacheDir) {
    const cacheFile = path.join(cacheDir, `${slug}.DESIGN.md`);
    try {
      const cached = await fs.readFile(cacheFile, "utf8");
      return { text: cached, fromCache: true };
    } catch {
      // fall through
    }
  }
  const url = `${RAW_BASE_URL}/${slug}/DESIGN.md`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const text = await res.text();
  if (cacheDir) {
    await fs.mkdir(cacheDir, { recursive: true });
    await fs.writeFile(path.join(cacheDir, `${slug}.DESIGN.md`), text, "utf8");
  }
  return { text, fromCache: false };
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceFonts(text) {
  let out = text;
  for (const [pattern, replacement] of FONT_EQUIVALENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

const KNOWN_GOOGLE_FONTS = [
  "Inter",
  "DM Sans",
  "Plus Jakarta Sans",
  "Instrument Serif",
  "Playfair Display",
  "Lora",
  "Space Grotesk",
  "Manrope",
  "Outfit",
  "Work Sans",
  "Merriweather",
  "Source Serif 4",
  "Cormorant Garamond",
  "Fraunces",
  "Libre Baskerville",
  "JetBrains Mono",
  "Space Mono",
  "Nunito",
  "Poppins",
  "Open Sans",
  "Lato",
  "Roboto",
  "Montserrat",
  "Bricolage Grotesque",
  "Figtree",
  "Onest",
  "Tenor Sans",
  "Instrument Sans",
  "Alegreya Sans",
];

function isKnownGoogleFont(name) {
  return KNOWN_GOOGLE_FONTS.some((g) => g.toLowerCase() === name.toLowerCase());
}

function isSerifFont(name) {
  return /serif|playfair|lora|merriweather|garamond|fraunces|baskerville/i.test(name);
}

function mapFontsList(rawFonts, styleName, bodyText) {
  const mapped = [];
  const pushUnique = (f) => {
    const clean = f.trim();
    if (clean && !mapped.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      mapped.push(clean);
    }
  };
  for (const rf of rawFonts || []) {
    let f = replaceFonts(rf).trim();
    if (!isKnownGoogleFont(f)) {
      f = /serif|editorial|display|baskerville|lora|playfair|garamond|fraunces|merriweather/i.test(rf)
        ? "Instrument Serif"
        : /mono|code/i.test(rf)
          ? "JetBrains Mono"
          : "Plus Jakarta Sans";
    }
    pushUnique(f);
  }
  for (const gf of KNOWN_GOOGLE_FONTS) {
    if (mapped.length >= 3) break;
    if (new RegExp(`\\b${escapeRegex(gf)}\\b`, "i").test(bodyText)) {
      pushUnique(gf);
    }
  }
  if (mapped.length === 0) {
    if (/serif/i.test(styleName) || /editorial/i.test(bodyText)) {
      mapped.push("Instrument Serif", "DM Sans");
    } else {
      mapped.push("Plus Jakarta Sans", "Inter");
    }
  }
  if (mapped.length === 1) {
    if (isSerifFont(mapped[0])) pushUnique("DM Sans");
    else if (mapped[0] === "Inter") pushUnique("Plus Jakarta Sans");
    else pushUnique("Inter");
  }
  return mapped.slice(0, 3);
}

function debrandText(rawText, spec, entry) {
  let out = rawText.replace(/\r\n/g, "\n");

  // 1. Strip the top HTML comment license URL and any URLs anywhere
  out = out.replace(/<!--\s*MIT licensed\.[\s\S]*?-->\s*/gi, "");
  out = out.replace(/https?:\/\/[^\s)>\]"']+/gi, "");

  // 2. Replace H1 title "# How ... is designed"
  out = out.replace(/^#\s+How\s+.+?\s+is\s+designed\s*$/im, `# ${spec.name} Design System`);
  out = out.replace(/^#\s+.+?$/m, `# ${spec.name} Design System`);

  // 3. Replace proprietary fonts FIRST so "Lead Sans" / "Wise Sans" / "Airbnb Cereal" don't become "this system Sans"
  out = replaceFonts(out);

  // 4. Build brand term list from entry + spec
  const terms = new Set(spec.brandTerms || []);
  if (entry.name) terms.add(entry.name);
  if (entry.host) terms.add(entry.host);
  if (entry.slug) {
    terms.add(entry.slug);
    terms.add(entry.slug.replace(/-/g, " "));
  }
  const hostBase = (entry.host || "").replace(/^www2?\./i, "").split(".")[0];
  // Only add hostBase if it isn't a common generic English word when standalone
  const genericWords = new Set(["lead", "wise", "range", "speak", "medium", "rains", "contra", "frame", "david", "vault"]);
  if (hostBase && hostBase.length >= 3 && !genericWords.has(hostBase.toLowerCase())) {
    terms.add(hostBase);
  }

  const sortedTerms = [...terms]
    .map((t) => t.trim())
    .filter((t) => t.length >= 3)
    .sort((a, b) => b.length - a.length);

  for (const term of sortedTerms) {
    const rxPossessive = new RegExp(`\\b${escapeRegex(term)}['’]s\\b`, "gi");
    out = out.replace(rxPossessive, "This system's");
    const rxThe = new RegExp(`\\bThe\\s+${escapeRegex(term)}\\b`, "gi");
    out = out.replace(rxThe, "This system");
    const rxPlain = new RegExp(`\\b${escapeRegex(term)}\\b`, "gi");
    out = out.replace(rxPlain, (match, offset, full) => {
      const prev = full.slice(Math.max(0, offset - 3), offset);
      return offset === 0 || /[.!?\n]\s*$/.test(prev) ? "This system" : "this system";
    });
  }

  // 5. Scrub any remaining domain-like strings
  out = out.replace(
    /\b(?:www2?\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|io|co|net|app|dev|ai|edu|eu|de|ca|au|ae|uk|xyz|health|study|page|supply|studio|coop)\b/gi,
    "the platform"
  );

  // 6. Scrub global third-party brand/foundry/author names
  for (const [rx, repl] of GLOBAL_BRAND_SCRUBS) {
    out = out.replace(rx, repl);
  }

  // 7. Normalize awkward artifacts and licensing boilerplate
  out = out
    .replace(/Verify licensing for these families before production use\.?/gi, "All mapped families are available via Google Fonts for web production.")
    .replace(/Licensing note:[^\n.]+\./gi, "Typography uses open Google Fonts equivalents for web production.")
    .replace(/©\s*\d{4}\s+This system[^\n"]*/gi, "© Business Name")
    .replace(/\bdesigned by [^,.]+ and (?:available|distributed) (?:from|by|through) [^,.]+,/gi, "selected for editorial clarity,")
    .replace(/\bThis this system\b/g, "This system")
    .replace(/\bthis this system\b/g, "this system")
    .replace(/\bThis system\s+design\s+system\b/gi, "This design system")
    .replace(/\bThis system\s+website\b/gi, "This design system")
    .replace(/\bthis system\s+website\b/gi, "this design system")
    .replace(/(^|[.!?]\s+|\n)this system(['’]s)?\b/g, (_, p1, p2) => `${p1}This system${p2 || ""}`)
    .replace(/^(#\s+[^\n]+)\n+(?=##\s)/m, "$1\n\n")
    .replace(/[^\S\n]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return `${MIT_NOTICE_BLOCK}\n\n${out}\n`;
}

// --- Color & WCAG Contrast Math ---
function normalizeHex(hex) {
  if (!hex || typeof hex !== "string") return null;
  const m = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1].toUpperCase();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return `#${h}`;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex);
  if (!h) return null;
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function saturation(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const l = (max + min) / 2;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

function mixHex(a, b, t) {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  if (!ra || !rb) return a;
  return rgbToHex(
    ra[0] + (rb[0] - ra[0]) * t,
    ra[1] + (rb[1] - ra[1]) * t,
    ra[2] + (rb[2] - ra[2]) * t
  );
}

function ensureAccentContrast(accent) {
  const whiteCr = contrastRatio("#FFFFFF", accent);
  const darkCr = contrastRatio("#111214", accent);
  if (Math.max(whiteCr, darkCr) >= 4.6) {
    return {
      accent,
      onAccent: whiteCr >= darkCr ? "#FFFFFF" : "#111214",
    };
  }
  // Nudge toward whichever polarity reaches >= 4.6 faster
  const target = whiteCr >= darkCr ? "#111214" : "#FFFFFF";
  const fg = whiteCr >= darkCr ? "#FFFFFF" : "#111214";
  let adjusted = accent;
  for (let step = 1; step <= 20; step++) {
    adjusted = mixHex(accent, target, step * 0.05);
    if (contrastRatio(fg, adjusted) >= 4.6) {
      return { accent: adjusted, onAccent: fg };
    }
  }
  return { accent: "#18181B", onAccent: "#FFFFFF" };
}

function extractColorsFromMarkdown(mdText) {
  const found = [];
  const matches = mdText.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || [];
  for (const m of matches) {
    const nh = normalizeHex(m);
    if (nh && !found.includes(nh)) found.push(nh);
  }
  return found;
}

function buildTokensAndPalette(entry, rawMdText, mode) {
  const rawColors = [
    ...extractColorsFromMarkdown(rawMdText),
    ...(entry.palette || []).map(normalizeHex).filter(Boolean),
  ];
  const unique = [];
  for (const c of rawColors) {
    if (c && !unique.includes(c)) unique.push(c);
  }

  if (mode === "dark") {
    const darks = unique.filter((c) => luminance(c) < 0.12).sort((a, b) => luminance(a) - luminance(b));
    const lights = unique.filter((c) => luminance(c) > 0.65).sort((a, b) => luminance(b) - luminance(a));
    const bg = darks[0] || "#111214";
    let surface = darks.find((c) => c !== bg && luminance(c) > luminance(bg) + 0.01) || mixHex(bg, "#FFFFFF", 0.07);
    if (luminance(surface) > 0.2) surface = mixHex(bg, "#FFFFFF", 0.08);
    let ink = lights[0] || "#F4F1EA";
    if (contrastRatio(ink, bg) < 7) ink = "#F5F3EE";
    const muted = mixHex(ink, bg, 0.36);

    const accents = unique
      .filter((c) => saturation(c) > 0.22 && contrastRatio(c, bg) >= 3.0)
      .sort((a, b) => saturation(b) - saturation(a));
    let rawAccent = accents[0] || lights[1] || "#E07A3D";
    if (contrastRatio(rawAccent, bg) < 3.2) rawAccent = "#E58B49";
    const { accent, onAccent } = ensureAccentContrast(rawAccent);
    const border = mixHex(bg, ink, 0.16);

    const palette = buildFivePalette([bg, surface, accent, muted, ink], unique);
    return { tokens: { bg, surface, ink, muted, accent, onAccent, border }, palette };
  }

  const veryLights = unique.filter((c) => luminance(c) >= 0.72).sort((a, b) => luminance(b) - luminance(a));
  const softLights = unique.filter((c) => luminance(c) >= 0.80 && luminance(c) <= 0.96);
  const darks = unique.filter((c) => luminance(c) <= 0.16).sort((a, b) => luminance(a) - luminance(b));

  let bg = softLights[0] || veryLights[0] || "#FAF8F5";
  let surface = veryLights.find((c) => c !== bg && luminance(c) > luminance(bg)) || "#FFFFFF";
  if (bg === "#FFFFFF" && softLights.length > 0) bg = softLights[0];
  if (contrastRatio(bg, "#000000") < 10) bg = "#FAF8F5";

  let ink = darks[0] || "#18181B";
  if (contrastRatio(ink, bg) < 7 || contrastRatio(ink, surface) < 7) {
    ink = "#16181D";
  }

  const muted = mixHex(ink, bg, 0.42);

  const colorful = unique
    .filter((c) => saturation(c) >= 0.2 && luminance(c) < 0.72)
    .sort((a, b) => saturation(b) * (contrastRatio(b, bg) >= 3 ? 1.5 : 0.7) - saturation(a) * (contrastRatio(a, bg) >= 3 ? 1.5 : 0.7));

  const rawAccent = colorful[0] || darks[1] || ink;
  const { accent, onAccent } = ensureAccentContrast(rawAccent);
  const border = mixHex(bg, ink, 0.15);

  const palette = buildFivePalette([bg, surface, accent, muted, ink], unique);
  return { tokens: { bg, surface, ink, muted, accent, onAccent, border }, palette };
}

function buildFivePalette(preferred, allUnique) {
  const out = [];
  for (const c of [...preferred, ...allUnique]) {
    const nh = normalizeHex(c);
    if (nh && !out.includes(nh)) out.push(nh);
    if (out.length === 5) break;
  }
  const fallbacks = ["#F7F5F0", "#FFFFFF", "#2B3A4A", "#64748B", "#141619"];
  for (const f of fallbacks) {
    if (out.length === 5) break;
    if (!out.includes(f)) out.push(f);
  }
  return out;
}

function extractRadius(rawMdText, tags = []) {
  const pxMatches = [...rawMdText.matchAll(/(\d+(?:\.\d+)?)\s*px\b[^.\n]{0,30}(?:radius|corner|round)/gi)];
  const radMatches = [...rawMdText.matchAll(/(?:radius|corner|rounded)[^.\n]{0,30}?(\d+(?:\.\d+)?)\s*(px|rem)\b/gi)];
  const candidates = [];
  for (const m of pxMatches) candidates.push(parseFloat(m[1]));
  for (const m of radMatches) {
    const val = parseFloat(m[1]);
    candidates.push(m[2].toLowerCase() === "rem" ? val * 16 : val);
  }
  const sensible = candidates.filter((v) => v >= 0 && v <= 32);
  if (sensible.length > 0) {
    sensible.sort((a, b) => a - b);
    const chosen = Math.round(sensible[Math.floor(sensible.length / 2)]);
    return `${chosen}px`;
  }
  if (tags.includes("rounded")) return "14px";
  if (tags.includes("editorial") || tags.includes("monochrome")) return "6px";
  return "10px";
}

function extractSection(md, headingRegex) {
  const lines = md.split("\n");
  let capturing = false;
  const buf = [];
  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      if (capturing) break;
      if (headingRegex.test(line)) {
        capturing = true;
        continue;
      }
    } else if (capturing) {
      buf.push(line);
    }
  }
  return buf.join("\n").trim();
}

function cleanProseLines(text, maxChars = 650) {
  if (!text) return "";
  const lines = text
    .split("\n")
    .filter((l) => !/^\|/.test(l.trim()) && !/^#{1,4}\s/.test(l.trim()) && !/^```/.test(l.trim()) && l.trim().length > 0);
  const joined = lines.join(" ").replace(/\s+/g, " ").trim();
  if (joined.length <= maxChars) return joined;
  const cut = joined.slice(0, maxChars);
  const lastPeriod = cut.lastIndexOf(".");
  return lastPeriod > maxChars * 0.5 ? cut.slice(0, lastPeriod + 1) : cut.trim() + ".";
}

function extractBulletList(text, headingPattern, maxItems = 4) {
  const lines = text.split("\n");
  let inSub = false;
  const items = [];
  for (const line of lines) {
    if (/^(?:#{2,4}|\*\*)/.test(line.trim())) {
      if (headingPattern.test(line)) {
        inSub = true;
        continue;
      } else if (inSub) {
        break;
      }
    }
    if (inSub && /^\s*[-*]\s+/.test(line)) {
      items.push(line.replace(/^\s*[-*]\s+/, "").trim());
      if (items.length >= maxItems) break;
    }
  }
  return items;
}

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function buildBrief({ spec, tokens, palette, fonts, radius, designMd }) {
  const overview = cleanProseLines(extractSection(designMd, /Overview|Visual Theme/i), 520);
  const colorsProse = cleanProseLines(extractSection(designMd, /Colors|Color Palette/i), 380);
  const typoProse = cleanProseLines(extractSection(designMd, /Typography/i), 340);
  const layoutProse = cleanProseLines(extractSection(designMd, /Layout/i), 420);
  const visualProse = cleanProseLines(extractSection(designMd, /Visual|Depth/i), 320);
  const guidanceSec = extractSection(designMd, /Practical|Guidance|Implementation|Do's and Don'ts/i);
  const preserveItems = extractBulletList(guidanceSec, /Preserve|^#{2,4}\s*Do\b/i, 4);
  const avoidItems = extractBulletList(guidanceSec, /Avoid|^#{2,4}\s*Don't\b/i, 4);

  const shadowDesc =
    /no drop shadow|avoid.*shadow|shadowless|relies on.*contrast|flat/i.test(designMd)
      ? "Flat elevation using crisp 1px borders and surface tone contrast rather than heavy drop shadows."
      : spec.mode === "dark"
        ? "Subtle ambient depth via tonal surface layering and fine hairline borders; avoid muddy gray drop shadows."
        : "Soft, low-opacity elevation reserved for floating cards and sticky action bars, paired with subtle 1px borders.";

  const displayFont = fonts[0];
  const bodyFont = fonts[1] || fonts[0];
  const nicheStr = spec.niches.join(", ");

  const defaultDos = [
    `Maintain high contrast between primary ink (${tokens.ink}) and canvas (${tokens.bg}) across mobile and desktop viewports.`,
    `Lead with ${displayFont} for hero headings and section titles, anchored by ${bodyFont} for scannable service descriptions and hours.`,
    `Keep primary WhatsApp and call-to-action buttons filled in ${tokens.accent} with ${tokens.onAccent} text and ${radius} corner geometry.`,
    `Use generous section padding (64px–96px desktop, 40px–56px mobile) so trust signals, reviews, and booking actions breathe.`,
  ];

  const defaultDonts = [
    `Do not introduce extra unrelated font families or unstyled default browser blues.`,
    `Do not crowd service cards with dense borders, heavy shadows, or multi-color badges.`,
    `Do not copy any third-party brand identity, wordmark, or placeholder domain copy.`,
    `Do not hide primary booking or click-to-call actions below noisy hero decorations.`,
  ];

  const dos = [...preserveItems, ...defaultDos].slice(0, 4);
  const donts = [...avoidItems, ...defaultDonts].slice(0, 4);

  let brief = `# ${spec.name} — Style Brief

## Aesthetic & Niche Fit
Best suited for **${nicheStr}** local businesses seeking a ${spec.moodTags.join(", ")} ${spec.mode}-mode presence. ${overview || `This system balances approachable local credibility with refined typographic hierarchy and disciplined surface contrast.`}

## Color Palette & Tokens
- **Canvas Background (\`bg\`):** \`${tokens.bg}\`
- **Elevated Surface (\`surface\`):** \`${tokens.surface}\`
- **Primary Ink (\`ink\`):** \`${tokens.ink}\`
- **Muted Ink (\`muted\`):** \`${tokens.muted}\`
- **Primary Accent (\`accent\`):** \`${tokens.accent}\` (foreground \`onAccent\`: \`${tokens.onAccent}\`)
- **Hairline Border (\`border\`):** \`${tokens.border}\`
- **Full 5-Swatch Palette:** ${palette.map((c) => `\`${c}\``).join(", ")}

${colorsProse || `The ${spec.mode} palette anchors readability in ${tokens.ink} ink over ${tokens.bg} canvas while reserving ${tokens.accent} for high-intent booking actions and key trust accents.`}

## Typography Pairing
- **Display / Headings:** \`${displayFont}\` (large hero scale 44px–60px desktop / 32px mobile, tight tracking \`-0.02em\`, leading \`1.08\`)
- **Body / UI Copy:** \`${bodyFont}\` (16px base, line-height \`1.55\`–\`1.6\`, clear regular/medium weight contrast)
- **Labels & Eyebrows:** \`${fonts[2] || bodyFont}\` (11px–12px uppercase, tracking \`0.08em\`–\`0.14em\`, muted ink)

${typoProse || `Hierarchy relies on deliberate scale jumps between display headings and calm body paragraphs rather than heavy font weights or decorative colors.`}

## Radius, Shadows & Visual Language
- **Corner Radius:** \`${radius}\` standard across cards and media frames; pill or \`${radius}\` for primary action buttons.
- **Shadow & Elevation:** ${shadowDesc}
${visualProse ? `\n${visualProse}` : ""}

## Layout Rhythm & Components
- **Layout Rhythm:** ${layoutProse || "Single-column mobile flow expanding to clean 2-column and 3-column desktop grids inside a 1080px–1140px max-width container. Alternate canvas and surface bands to separate hero, trust strip, services, reviews, FAQ, and map location without clutter."}
- **Navigation Bar:** Sticky single-row header on \`${tokens.surface}\` with \`1px solid ${tokens.border}\` bottom divider, clear business name on the left, and click-to-call phone link plus primary WhatsApp action on the right.
- **Buttons:** Primary CTA uses \`${tokens.accent}\` fill with \`${tokens.onAccent}\` label, generous horizontal padding (\`24px–28px\`), and \`${radius}\` radius. Secondary actions use a crisp \`1px solid ${tokens.border}\` outline.
- **Cards:** Service and review cards sit on \`${tokens.surface}\` with \`24px\` internal padding, \`${radius}\` corners, and consistent \`16px–24px\` grid gutters.

## Do's & Don'ts
**Do:**
${dos.map((d) => `- ${d}`).join("\n")}

**Don't:**
${donts.map((d) => `- ${d}`).join("\n")}
`;

  let wc = countWords(brief);
  if (wc > 740) {
    brief = `# ${spec.name} — Style Brief

## Aesthetic & Niche Fit
Best suited for **${nicheStr}** local businesses seeking a ${spec.moodTags.join(", ")} ${spec.mode}-mode presence. ${cleanProseLines(overview, 260)}

## Color Palette & Tokens
- **Canvas Background (\`bg\`):** \`${tokens.bg}\`
- **Elevated Surface (\`surface\`):** \`${tokens.surface}\`
- **Primary Ink (\`ink\`):** \`${tokens.ink}\`
- **Muted Ink (\`muted\`):** \`${tokens.muted}\`
- **Primary Accent (\`accent\`):** \`${tokens.accent}\` (foreground \`onAccent\`: \`${tokens.onAccent}\`)
- **Hairline Border (\`border\`):** \`${tokens.border}\`
- **5-Swatch Palette:** ${palette.map((c) => `\`${c}\``).join(", ")}

${cleanProseLines(colorsProse, 200)}

## Typography Pairing
- **Display / Headings:** \`${displayFont}\` (44px–60px desktop / 32px mobile, tracking \`-0.02em\`, leading \`1.08\`)
- **Body / UI Copy:** \`${bodyFont}\` (16px base, line-height \`1.55\`)
- **Labels & Eyebrows:** \`${fonts[2] || bodyFont}\` (11px–12px uppercase, tracking \`0.1em\`)

## Radius, Shadows & Visual Language
- **Corner Radius:** \`${radius}\` on cards and media frames; matching \`${radius}\` or pill shape on primary buttons.
- **Shadow & Elevation:** ${shadowDesc}

## Layout Rhythm & Components
- **Layout Rhythm:** ${cleanProseLines(layoutProse, 220) || "Clean responsive 1120px container, 64px–88px section spacing, and clear visual band alternation between hero, trust bar, 3-column services grid, about section, reviews, FAQ, and map."}
- **Navigation Bar:** Sticky single-row bar on \`${tokens.surface}\` with \`1px solid ${tokens.border}\`, business name left, click-to-call and WhatsApp CTA right.
- **Buttons:** Primary CTA in \`${tokens.accent}\` with \`${tokens.onAccent}\` text and \`24px\` horizontal padding; secondary outlined in \`${tokens.border}\`.
- **Cards:** \`${tokens.surface}\` background, \`24px\` internal padding, \`${radius}\` corners, \`20px\` grid gap.

## Do's & Don'ts
**Do:**
${dos.slice(0, 3).map((d) => `- ${d}`).join("\n")}

**Don't:**
${donts.slice(0, 3).map((d) => `- ${d}`).join("\n")}
`;
    wc = countWords(brief);
  }
  if (wc < 410) {
    brief += `\n## Local Business Conversion Notes\nKeep above-the-fold mobile hierarchy focused on immediate trust: business name, neighborhood, rating badge, and direct WhatsApp booking button visible at 375px width without scrolling. Pair service cards with concise 2-line descriptions, transparent starting expectations, and clear next-step CTAs.\n`;
  }
  return brief.trim() + "\n";
}

function verifyArtifacts(styles, rawIndexEntries) {
  const errors = [];
  const allForbidden = new Set();

  for (const spec of CURATED_SPECS) {
    allForbidden.add(spec.slug.toLowerCase());
    for (const t of spec.brandTerms || []) {
      if (t.length >= 4) allForbidden.add(t.toLowerCase());
    }
  }
  // Remove standalone English words that legitimately appear in style descriptions
  for (const safe of [
    "medium", "range", "speak", "wise", "rains", "contra", "framework", "david", "rabbit",
    "oasis", "vibrant", "measured", "gentle", "empirical", "oxford", "daylight", "vault",
    "fable", "tandem", "mellow", "celeste", "north end", "gen 3", "gen 4"
  ]) {
    allForbidden.delete(safe);
  }

  const domainRegex = /\b[a-z0-9-]+\.(?:com|org|io|co|net|app|dev|ai|edu|eu|de|ca|au|ae|uk|xyz|health|study)\b/gi;
  const urlRegex = /https?:\/\//gi;

  for (const s of styles) {
    if ("source_slug" in s || "slug" in s || "host" in s) {
      errors.push(`Forbidden source field present in style ${s.id}`);
    }
    if (!Array.isArray(s.palette) || s.palette.length !== 5) {
      errors.push(`Palette length !== 5 for ${s.id}`);
    }
    if (new Set(s.fonts).size !== s.fonts.length) {
      errors.push(`Duplicate fonts in ${s.id}: ${s.fonts.join(", ")}`);
    }
    const wc = countWords(s.brief);
    if (wc < 380 || wc > 780) {
      errors.push(`Brief word count out of range (${wc}) for ${s.id}`);
    }
    if (!s.designMd.includes("Copyright (c) 2026 Fudge") || !s.designMd.includes("Copyright (c) 2026 VoltAgent")) {
      errors.push(`Missing MIT copyright notice in designMd for ${s.id}`);
    }
    const inkBg = contrastRatio(s.tokens.ink, s.tokens.bg);
    const inkSurf = contrastRatio(s.tokens.ink, s.tokens.surface);
    const onAcc = contrastRatio(s.tokens.onAccent, s.tokens.accent);
    if (inkBg < 4.5 || inkSurf < 4.5 || onAcc < 4.5) {
      errors.push(`Low contrast for ${s.id}: ink/bg=${inkBg.toFixed(2)}, ink/surf=${inkSurf.toFixed(2)}, onAcc=${onAcc.toFixed(2)}`);
    }

    const blob = JSON.stringify({
      id: s.id,
      name: s.name,
      niches: s.niches,
      moodTags: s.moodTags,
      fonts: s.fonts,
      brief: s.brief,
      designMd: s.designMd,
    });

    const urls = blob.match(urlRegex);
    if (urls) errors.push(`URL found in ${s.id}: ${urls.join(", ")}`);

    const domains = blob.match(domainRegex);
    if (domains) errors.push(`Domain found in ${s.id}: ${domains.join(", ")}`);

    const lower = blob.toLowerCase();
    for (const term of allForbidden) {
      const rx = new RegExp(`\\b${escapeRegex(term)}\\b`, "i");
      if (rx.test(lower)) {
        errors.push(`Leaked brand term "${term}" in ${s.id}`);
      }
    }
  }

  for (const idx of rawIndexEntries) {
    if ("source_slug" in idx) errors.push(`source_slug in index.json for ${idx.id}`);
  }

  return errors;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  console.log(`Fetching index from ${INDEX_URL}...`);
  const allDesigns = await fetchJsonOnce(INDEX_URL, args.cacheDir);
  const bySlug = new Map(allDesigns.map((d) => [d.slug, d]));

  await fs.mkdir(STYLES_DIR, { recursive: true });
  await fs.mkdir(path.dirname(APP_DATA_PATH), { recursive: true });
  await fs.writeFile(path.join(STYLES_DIR, "ATTRIBUTION.md"), ATTRIBUTION_MD, "utf8");

  const indexEntries = [];
  const bundleStyles = [];

  for (let i = 0; i < CURATED_SPECS.length; i++) {
    const spec = CURATED_SPECS[i];
    const entry = bySlug.get(spec.slug);
    if (!entry) {
      throw new Error(`Missing slug in designs.json: ${spec.slug}`);
    }

    const { text: rawMd, fromCache } = await fetchRawDesignMd(spec.slug, args.cacheDir);
    if (!fromCache && i < CURATED_SPECS.length - 1) {
      await sleep(REQUEST_DELAY_MS);
    }

    const designMd = debrandText(rawMd, spec, entry);
    const fonts = mapFontsList(entry.fonts, spec.name, designMd);
    const { tokens, palette } = buildTokensAndPalette(entry, rawMd, spec.mode);
    const radius = extractRadius(rawMd, entry.tags || []);
    const brief = buildBrief({ spec, tokens, palette, fonts, radius, designMd });

    const styleDir = path.join(STYLES_DIR, spec.id);
    await fs.mkdir(styleDir, { recursive: true });
    await fs.writeFile(path.join(styleDir, "DESIGN.md"), designMd, "utf8");
    await fs.writeFile(path.join(styleDir, "style-brief.md"), brief, "utf8");

    indexEntries.push({
      id: spec.id,
      name: spec.name,
      niches: spec.niches,
      moodTags: spec.moodTags,
      mode: spec.mode,
      palette,
      fonts,
      radius,
      tokens,
      designMdPath: `design-styles/${spec.id}/DESIGN.md`,
      briefPath: `design-styles/${spec.id}/style-brief.md`,
    });

    bundleStyles.push({
      id: spec.id,
      name: spec.name,
      niches: spec.niches,
      moodTags: spec.moodTags,
      mode: spec.mode,
      palette,
      fonts,
      radius,
      tokens,
      brief,
      designMd,
    });

    console.log(`[${i + 1}/${CURATED_SPECS.length}] Curated ${spec.id} (${spec.mode}, ${fonts.join(" / ")}, ${countWords(brief)}w)`);
  }

  await fs.writeFile(path.join(STYLES_DIR, "index.json"), JSON.stringify(indexEntries, null, 2) + "\n", "utf8");
  await fs.writeFile(APP_DATA_PATH, JSON.stringify({ styles: bundleStyles }, null, 2) + "\n", "utf8");

  const errors = verifyArtifacts(bundleStyles, indexEntries);
  if (errors.length > 0) {
    console.error("VERIFICATION ERRORS:");
    for (const e of errors) console.error(" - " + e);
    process.exitCode = 1;
  } else {
    console.log(`\nSUCCESS: ${bundleStyles.length} styles curated, verified clean, and written to design-styles/ + app/data/design-styles.json.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import type { ArchetypeId, SectionSlot } from "./demoArchetypes";
import type { Lead } from "./types";

export type NicheKey =
  | "restaurant"
  | "cafe"
  | "dentist"
  | "salon"
  | "spa"
  | "gym"
  | "lawyer"
  | "coaching"
  | "clinic"
  | "general";

export type OfferingItem = {
  title: string;
  detail: string;
};

export type OfferingTab = {
  tab: string;
  items: OfferingItem[];
};

export type NicheFaq = {
  q: string;
  a: string;
};

export type NicheRecipe = {
  key: NicheKey;
  label: string;
  schemaType: string;
  ctaPrimary: string;
  ctaSecondary: string;
  offeringsTitle: string;
  offeringsSubtitle: string;
  offeringTabs: OfferingTab[];
  sectionTitles: Record<SectionSlot, string>;
  faqs: NicheFaq[];
};

export type SignatureSpec = {
  kind: string;
  title: string;
  label: string;
  svgHtml?: string;
};

export type SignatureLeadInput = Pick<
  Lead,
  "name" | "category" | "city" | "address" | "rating" | "reviewsCount" | "photosCount" | "yearsInBusiness"
> & {
  photos?: string[];
  hours?: string[];
  attributes?: string[];
  priceLevel?: string;
};

const NICHE_MATCH_RULES: { key: NicheKey; keywords: string[]; exactWords?: Set<string> }[] = [
  {
    key: "dentist",
    keywords: ["dentist", "dental", "orthodont", "tooth", "teeth", "smile", "implant", "endodont"],
  },
  {
    key: "cafe",
    keywords: ["cafe", "café", "coffee", "roaster", "espresso", "tea", "chai", "patisserie"],
    exactWords: new Set(["tea"]),
  },
  {
    key: "restaurant",
    keywords: ["restaurant", "dining", "bistro", "kitchen", "bakery", "dhaba", "eatery", "biryani", "sweet", "food"],
  },
  {
    key: "salon",
    keywords: ["salon", "hair", "beauty", "barber", "parlour", "parlor", "bridal", "makeup", "nail", "grooming"],
  },
  {
    key: "spa",
    keywords: ["spa", "wellness", "ayurved", "massage", "yoga", "facial", "reflexology"],
    exactWords: new Set(["spa"]),
  },
  {
    key: "gym",
    keywords: ["gym", "fitness", "crossfit", "pilates", "workout", "athletic", "strength", "martial"],
    exactWords: new Set(["gym"]),
  },
  {
    key: "lawyer",
    keywords: ["lawyer", "advocate", "legal", "attorney", "law", "notary", "counsel", "chambers"],
    exactWords: new Set(["law"]),
  },
  {
    key: "coaching",
    keywords: ["coaching", "tuition", "academy", "institute", "tutor", "classes", "mentor", "prep"],
  },
  {
    key: "clinic",
    keywords: ["clinic", "doctor", "medical", "polyclinic", "diagnostic", "physio", "physician", "hospital"],
  },
];

export function resolveNicheKey(category: string): NicheKey {
  const q = (category ?? "").trim().toLowerCase();
  if (!q) return "general";

  for (const rule of NICHE_MATCH_RULES) {
    for (const kw of rule.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = rule.exactWords?.has(kw)
        ? `(?:^|\\b)${escaped}(?:\\b|$)`
        : `(?:^|\\b)${escaped}`;
      if (new RegExp(pattern, "i").test(q)) {
        return rule.key;
      }
    }
  }
  return "general";
}

export const NICHE_RECIPES: Record<NicheKey, NicheRecipe> = {
  restaurant: {
    key: "restaurant",
    label: "Restaurant",
    schemaType: "Restaurant",
    ctaPrimary: "Book Table / Order",
    ctaSecondary: "Call",
    offeringsTitle: "From the Kitchen",
    offeringsSubtitle: "Prepared fresh to order for dine-in, family meals, and takeaway.",
    offeringTabs: [
      {
        tab: "Signature Mains",
        items: [
          { title: "House Specials", detail: "Regional and classic mains cooked in small batches with whole spices." },
          { title: "Slow-Cooked Curries", detail: "Rich gravies simmered to order, balanced for individual or shared plates." },
          { title: "Tandoor & Grill", detail: "Char-finished skewers, kebabs, and seasonal vegetables served hot." },
        ],
      },
      {
        tab: "Breads & Sides",
        items: [
          { title: "Fresh Flatbreads", detail: "Crisp naans, rotis, and parathas baked straight from the oven." },
          { title: "Fragrant Rice & Biryani", detail: "Long-grain basmati preparations layered with herbs and aromatics." },
          { title: "Accompaniments", detail: "House chutneys, raita, pickled onions, and crisp starters." },
        ],
      },
      {
        tab: "Drinks & Desserts",
        items: [
          { title: "Coolers & Chaas", detail: "Refreshing house beverages, spiced buttermilk, and seasonal juices." },
          { title: "Traditional Sweets", detail: "Warm classics and chilled desserts to finish the meal." },
          { title: "Group & Family Platters", detail: "Curated multi-course spreads for weekend dining and celebrations." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Guest Rating & Highlights",
      offerings: "From the Kitchen",
      story: "Our Kitchen & Table",
      gallery: "Inside the Dining Room",
      reviews: "Guest Notes",
      faq: "Dining & Reservations FAQ",
      location: "Table & Directions",
    },
    faqs: [
      {
        q: "How do I reserve a table or ask about group seating?",
        a: "Tap Book Table / Order to message us on WhatsApp with your party size and preferred time. We confirm table availability quickly.",
      },
      {
        q: "Do you accommodate vegetarian or mild-spice requests?",
        a: "Yes. Let our dining team know your spice preference or dietary requirements while ordering so dishes can be adjusted.",
      },
      {
        q: "Is takeaway or direct parcel pickup available?",
        a: "Yes, you can message us on WhatsApp or call ahead for fresh takeaway packing so your order is ready when you arrive.",
      },
      {
        q: "What payment methods and parking options are available?",
        a: "We accept UPI, cards, and cash at the table. Message or call us before arriving for the easiest nearby parking landmark.",
      },
    ],
  },
  cafe: {
    key: "cafe",
    label: "Cafe",
    schemaType: "CafeOrCoffeeShop",
    ctaPrimary: "Reserve on WhatsApp",
    ctaSecondary: "Call",
    offeringsTitle: "Brew Bar & Bakery",
    offeringsSubtitle: "Small-batch espresso, cold brews, and freshly baked plates throughout the day.",
    offeringTabs: [
      {
        tab: "Espresso & Filter",
        items: [
          { title: "House Espresso", detail: "Balanced shots pulled fresh for lattes, flat whites, and cortados." },
          { title: "Manual Pour-Over", detail: "Clean single-origin brews highlighting bright roasted notes." },
          { title: "Cold Brew & Tonics", detail: "Slow-steeped chilled coffee served over ice or citrus tonic." },
        ],
      },
      {
        tab: "Bakehouse",
        items: [
          { title: "Flaky Pastries", detail: "Laminated croissants, danishes, and morning buns baked in-house." },
          { title: "Sourdough Toasts", detail: "Thick-cut artisan loaves topped with seasonal spreads and herbs." },
          { title: "Tea Cakes & Cookies", detail: "Warm slices and crisp bakes paired for afternoon coffee." },
        ],
      },
      {
        tab: "All-Day Plates",
        items: [
          { title: "Breakfast Bowls", detail: "Wholesome morning plates built with fresh produce and grains." },
          { title: "Artisanal Sandwiches", detail: "Pressed paninis and cold sandwiches prepared to order." },
          { title: "Artisan Teas & Chai", detail: "Loose-leaf infusions and spiced brewed chai served hot or iced." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Guest Proof & Coffee Notes",
      offerings: "Brew Bar & Bakery",
      story: "Roast & Space",
      gallery: "Inside the Cafe",
      reviews: "Regulars Say",
      faq: "Visiting & Seating FAQ",
      location: "Find the Cafe",
    },
    faqs: [
      {
        q: "Can I reserve a table for a small catch-up or remote work?",
        a: "Yes, send us a quick WhatsApp message with your time and group size and we will let you know seating availability.",
      },
      {
        q: "Do you offer dairy-free milk options?",
        a: "Yes, plant-based milk alternatives are available on request across espresso and cold coffee drinks.",
      },
      {
        q: "Can I pre-order bakes or coffee for takeaway?",
        a: "You can message us on WhatsApp before stopping by so your coffee and bakehouse items are packed fresh.",
      },
      {
        q: "Which payment options do you accept?",
        a: "UPI, major debit and credit cards, and cash are accepted at the counter.",
      },
    ],
  },
  dentist: {
    key: "dentist",
    label: "Dentist",
    schemaType: "Dentist",
    ctaPrimary: "Book Appointment",
    ctaSecondary: "Call",
    offeringsTitle: "Dental Treatments",
    offeringsSubtitle: "Clear diagnosis, sterile instruments, and calm step-by-step explanations before treatment.",
    offeringTabs: [
      {
        tab: "Preventive & Checkups",
        items: [
          { title: "Oral Checkup & Digital X-Ray", detail: "Thorough clinical exam with clear explanation of every finding." },
          { title: "Scaling & Polishing", detail: "Gentle plaque and tartar removal for healthy gums and fresh breath." },
          { title: "Paediatric Dentistry", detail: "Patient-paced checkups and preventive seals tailored for children." },
        ],
      },
      {
        tab: "Restorative Care",
        items: [
          { title: "Tooth-Coloured Fillings", detail: "Natural-shade composite restorations that blend seamlessly." },
          { title: "Painless Root Canal", detail: "Precision endodontic treatment focused on comfort and tooth preservation." },
          { title: "Crowns & Dental Implants", detail: "Durable custom-fitted restorations built for natural bite function." },
        ],
      },
      {
        tab: "Smile & Alignment",
        items: [
          { title: "Clear Aligners & Braces", detail: "Structured orthodontic planning for gradual, predictable alignment." },
          { title: "Teeth Whitening", detail: "Clinic-supervised brightening designed to protect enamel sensitivity." },
          { title: "Smile Design Consult", detail: "Individual assessment covering proportion, shade, and long-term maintenance." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Patient Trust & Credentials",
      offerings: "Dental Treatments",
      story: "Approach to Gentle Dentistry",
      gallery: "Inside the Practice",
      reviews: "Patient Experiences",
      faq: "First-Visit & Appointment FAQ",
      location: "Practice Timings & Directions",
    },
    faqs: [
      {
        q: "How do I book a consultation or same-day dental visit?",
        a: "Click Book Appointment to message on WhatsApp with your concern and preferred slot. Urgent pain visits are prioritised when open.",
      },
      {
        q: "What happens during a first dental checkup?",
        a: "The dentist examines your teeth and gums, reviews any discomfort, and shares a clear treatment plan before starting any procedure.",
      },
      {
        q: "Are sterilisation protocols followed between patients?",
        a: "Yes. Autoclave sterilisation and sealed instrument packs are standard before every appointment.",
      },
      {
        q: "What payment modes are accepted?",
        a: "UPI, debit and credit cards, and cash are accepted at the reception desk, with itemised receipts provided.",
      },
    ],
  },
  salon: {
    key: "salon",
    label: "Salon",
    schemaType: "BeautySalon",
    ctaPrimary: "Book Hair / Beauty Slot",
    ctaSecondary: "Call",
    offeringsTitle: "Hair, Beauty & Grooming",
    offeringsSubtitle: "Tailored consultations, quality formulations, and unhurried chair time.",
    offeringTabs: [
      {
        tab: "Hair & Styling",
        items: [
          { title: "Precision Haircut & Blowout", detail: "Face-framing cuts shaped for effortless daily styling." },
          { title: "Global Colour & Balayage", detail: "Custom-blended tones with bond-protecting conditioning." },
          { title: "Keratin & Smoothening", detail: "Frizz-taming treatments tailored to hair texture and humidity." },
        ],
      },
      {
        tab: "Skin & Facials",
        items: [
          { title: "Glow & Cleanup Rituals", detail: "Deep cleansing facials customised for skin hydration and clarity." },
          { title: "De-Tan & Exfoliation", detail: "Gentle brightening sessions suited for regular maintenance." },
          { title: "Threading & Brow Shaping", detail: "Clean, balanced brow framing and facial grooming." },
        ],
      },
      {
        tab: "Bridal & Nails",
        items: [
          { title: "Bridal & Occasion Makeup", detail: "Long-wear event looks planned with advance skin prep." },
          { title: "Manicure & Pedicure", detail: "Relaxing hand and foot grooming with clean cuticle work." },
          { title: "Gel Polish & Nail Art", detail: "Chip-resistant finishes in classic neutrals and seasonal shades." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Client Trust & Craft",
      offerings: "Hair, Beauty & Grooming",
      story: "Our Studio & Stylists",
      gallery: "Looks & Studio",
      reviews: "Client Notes",
      faq: "Booking & Session FAQ",
      location: "Studio & Directions",
    },
    faqs: [
      {
        q: "Should I book my hair or beauty slot in advance?",
        a: "Booking ahead on WhatsApp helps us reserve your preferred stylist, especially on weekends and evenings. Walk-ins are accommodated when chairs are open.",
      },
      {
        q: "Can I get a quick consultation before choosing hair colour or treatment?",
        a: "Yes. Every service begins with a short hair and scalp check so your stylist recommends what suits your texture.",
      },
      {
        q: "Do you handle bridal or group party bookings?",
        a: "Yes. Message us on WhatsApp with your event date and headcount to plan trial and getting-ready slots.",
      },
      {
        q: "Which payment options are available?",
        a: "We accept UPI, cards, and cash at checkout.",
      },
    ],
  },
  spa: {
    key: "spa",
    label: "Spa",
    schemaType: "HealthAndBeautyBusiness",
    ctaPrimary: "Book Wellness Session",
    ctaSecondary: "Call",
    offeringsTitle: "Therapies & Rituals",
    offeringsSubtitle: "Restorative bodywork, aromatic oils, and calm private rooms designed for deep reset.",
    offeringTabs: [
      {
        tab: "Body Therapies",
        items: [
          { title: "Deep Tissue Release", detail: "Focused slow-pressure bodywork easing neck, shoulder, and back tension." },
          { title: "Ayurvedic Abhyanga", detail: "Warm herbal oil therapy following traditional rhythmic strokes." },
          { title: "Aromatherapy Massage", detail: "Calming essential oil blends selected to restore sleep and ease stress." },
        ],
      },
      {
        tab: "Facial & Body Rituals",
        items: [
          { title: "Botanical Facial Ritual", detail: "Soothing multi-step facial cleanse, steam, and lymphatic massage." },
          { title: "Herbal Body Polish", detail: "Mineral and botanical exfoliation leaving skin soft and nourished." },
          { title: "Steam & Relaxation", detail: "Quiet post-therapy wind-down with warm herbal infusion." },
        ],
      },
      {
        tab: "Express & Couples",
        items: [
          { title: "Foot Reflexology", detail: "Targeted pressure-point work for tired feet and lower legs." },
          { title: "Head, Neck & Shoulder", detail: "Focused upper-body relief ideal between busy workdays." },
          { title: "Private Couple Suite", detail: "Synchronised sessions in a serene twin-bed suite." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Client Trust & Calm",
      offerings: "Therapies & Rituals",
      story: "Our Sanctuary",
      gallery: "Spaces & Rituals",
      reviews: "Guest Reflections",
      faq: "Session & Preparation FAQ",
      location: "Visit & Directions",
    },
    faqs: [
      {
        q: "How early should I arrive before my spa session?",
        a: "Arriving a little ahead of your reserved slot gives you time to settle in, share pressure preferences, and start calmly.",
      },
      {
        q: "Can pressure and oil blends be customised?",
        a: "Yes. Your therapist checks your comfort, target tension areas, and preferred aroma before beginning.",
      },
      {
        q: "Are fresh linens and shower facilities provided?",
        a: "Fresh towels, robes, and private preparation amenities are included with full therapy sessions.",
      },
      {
        q: "How do I book or reschedule on WhatsApp?",
        a: "Send us a WhatsApp message with your preferred day and therapy; our reception confirms available private rooms.",
      },
    ],
  },
  gym: {
    key: "gym",
    label: "Gym",
    schemaType: "ExerciseGym",
    ctaPrimary: "Book Free Trial",
    ctaSecondary: "Call",
    offeringsTitle: "Training Programs",
    offeringsSubtitle: "Structured strength, conditioning, and coached floor support for every starting level.",
    offeringTabs: [
      {
        tab: "Strength & Conditioning",
        items: [
          { title: "Free Weights & Barbell Zone", detail: "Dedicated racks, benches, and Olympic plates for progressive strength." },
          { title: "Functional & HIIT Turf", detail: "Sleds, kettlebells, and conditioning circuits for stamina and power." },
          { title: "Guided Machine Floor", detail: "Well-maintained resistance stations suited for safe solo training." },
        ],
      },
      {
        tab: "Coaching & Plans",
        items: [
          { title: "1-on-1 Personal Training", detail: "Form coaching, tailored weekly splits, and steady accountability." },
          { title: "Beginner Onboarding", detail: "Movement screening and foundational technique before loading." },
          { title: "Habit & Meal Guidance", detail: "Practical everyday protein and recovery guidance around your schedule." },
        ],
      },
      {
        tab: "Group Sessions",
        items: [
          { title: "Small-Group Conditioning", detail: "Coach-led energy in capped groups so form stays sharp." },
          { title: "Mobility & Core", detail: "Joint range, posture, and core stability sessions for longevity." },
          { title: "Weekend Endurance", detail: "Team circuits and metabolic conditioning to finish the week strong." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Member Proof & Coaching",
      offerings: "Training Programs",
      story: "Training Philosophy",
      gallery: "Floor & Equipment",
      reviews: "Member Stories",
      faq: "Trial & Membership FAQ",
      location: "Gym Hours & Directions",
    },
    faqs: [
      {
        q: "How do I book a free trial workout?",
        a: "Tap Book Free Trial to message us on WhatsApp with your preferred morning or evening slot. Bring comfortable workout shoes and a water bottle.",
      },
      {
        q: "Is the gym beginner-friendly if I have never lifted weights?",
        a: "Yes. Floor coaches help you learn machine setup, posture, and safe progressions during your first sessions.",
      },
      {
        q: "Do you offer personal training alongside regular access?",
        a: "Yes. You can join for general floor access or pair it with dedicated 1-on-1 coaching based on your goals.",
      },
      {
        q: "What payment methods are accepted for memberships?",
        a: "UPI, debit and credit cards, and bank transfers are accepted at the front desk.",
      },
    ],
  },
  lawyer: {
    key: "lawyer",
    label: "Legal Practice",
    schemaType: "LegalService",
    ctaPrimary: "Schedule Consultation",
    ctaSecondary: "Call",
    offeringsTitle: "Practice Areas",
    offeringsSubtitle: "Measured legal counsel, thorough documentation, and direct representation.",
    offeringTabs: [
      {
        tab: "Property & Civil",
        items: [
          { title: "Property & Title Due Diligence", detail: "Chain-of-title checks, sale deeds, and registration verification." },
          { title: "RERA & Society Matters", detail: "Builder disputes, possession delays, and housing society advisory." },
          { title: "Civil Litigation", detail: "Structured representation across injunctions, recovery, and civil suits." },
        ],
      },
      {
        tab: "Commercial & Contracts",
        items: [
          { title: "Agreement Drafting & Review", detail: "Clear commercial contracts, vendor terms, and lease agreements." },
          { title: "Business & Compliance", detail: "Entity structuring, notices, and ongoing legal governance." },
          { title: "Dispute Resolution", detail: "Pre-litigation notices, mediation strategy, and arbitration support." },
        ],
      },
      {
        tab: "Personal & Family",
        items: [
          { title: "Wills & Succession", detail: "Estate planning, probate filings, and family settlement deeds." },
          { title: "Family Law Advisory", detail: "Confidential counsel and representation handled with discretion." },
          { title: "Legal Notices & Affidavits", detail: "Prompt drafting and verification for formal statutory filings." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Client Trust & Counsel",
      offerings: "Practice Areas",
      story: "Chambers & Approach",
      gallery: "Our Chambers",
      reviews: "Client Feedback",
      faq: "Consultation & Process FAQ",
      location: "Chambers & Directions",
    },
    faqs: [
      {
        q: "How do I schedule an initial legal consultation?",
        a: "Use Schedule Consultation on WhatsApp or call our chambers to fix an in-person or video appointment slot.",
      },
      {
        q: "What documents should I bring to the first meeting?",
        a: "Bring copies of relevant agreements, notices, title papers, or court orders along with a brief timeline of events.",
      },
      {
        q: "Are client discussions kept strictly confidential?",
        a: "Yes. Every inquiry and document shared during consultation is treated with strict professional confidentiality.",
      },
      {
        q: "Are online consultations available for outstation clients?",
        a: "Yes, video and phone consultations can be arranged once documents are shared ahead of the slot.",
      },
    ],
  },
  coaching: {
    key: "coaching",
    label: "Coaching Institute",
    schemaType: "EducationalOrganization",
    ctaPrimary: "Book Demo Class",
    ctaSecondary: "Call",
    offeringsTitle: "Batches & Mentorship",
    offeringsSubtitle: "Concept clarity, small-batch attention, and regular assessment with transparent feedback.",
    offeringTabs: [
      {
        tab: "Foundation & School",
        items: [
          { title: "Concept Mastery Batches", detail: "Step-by-step classroom teaching focused on fundamentals before speed." },
          { title: "Board Exam Preparation", detail: "Structured syllabus completion, answer-writing practice, and revision." },
          { title: "Small-Group Doubt Sessions", detail: "Dedicated sessions to resolve weak topics without falling behind." },
        ],
      },
      {
        tab: "Competitive Prep",
        items: [
          { title: "Targeted Entrance Tracks", detail: "Focused problem-solving workshops calibrated to exam patterns." },
          { title: "Weekly Mock Tests", detail: "Timed practice papers followed by error-log analysis." },
          { title: "Curated Study Modules", detail: "Topic-wise notes and graded practice sheets included with batches." },
        ],
      },
      {
        tab: "Mentorship",
        items: [
          { title: "1-on-1 Academic Mentoring", detail: "Individual study plans aligned to each student's pace and goals." },
          { title: "Parent Progress Check-Ins", detail: "Regular updates on attendance, test trends, and next focus areas." },
          { title: "Demo & Diagnostic Session", detail: "Attend a trial class to experience teaching clarity before enrolling." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Student & Parent Trust",
      offerings: "Batches & Mentorship",
      story: "Teaching Method",
      gallery: "Classrooms & Study Space",
      reviews: "Student & Parent Notes",
      faq: "Demo Class & Batch FAQ",
      location: "Centre & Directions",
    },
    faqs: [
      {
        q: "Can a student attend a demo class before joining?",
        a: "Yes. Tap Book Demo Class on WhatsApp to reserve a trial session and meet the faculty.",
      },
      {
        q: "How are batch timings scheduled around school hours?",
        a: "We run morning, evening, and weekend batch options so students can balance school and self-study comfortably.",
      },
      {
        q: "Do parents receive regular progress updates?",
        a: "Yes. Attendance and mock-test performance are shared periodically with actionable study feedback.",
      },
      {
        q: "What study material is provided?",
        a: "Printed chapter notes, practice worksheets, and test papers are provided in line with the batch syllabus.",
      },
    ],
  },
  clinic: {
    key: "clinic",
    label: "Clinic",
    schemaType: "MedicalClinic",
    ctaPrimary: "Book Appointment",
    ctaSecondary: "Call",
    offeringsTitle: "Consultations & Services",
    offeringsSubtitle: "Attentive clinical evaluation, clear guidance, and organised follow-up visits.",
    offeringTabs: [
      {
        tab: "Primary Consultations",
        items: [
          { title: "General Physician Visit", detail: "Unrushed evaluation of acute symptoms, fever, and everyday health concerns." },
          { title: "Preventive Health Review", detail: "Routine checkups, blood pressure monitoring, and lifestyle guidance." },
          { title: "Follow-Up & Report Review", detail: "Clear explanation of lab reports and ongoing medication plans." },
        ],
      },
      {
        tab: "Ongoing Management",
        items: [
          { title: "Chronic Condition Care", detail: "Structured monitoring for diabetes, thyroid, hypertension, and respiratory health." },
          { title: "Senior Health Support", detail: "Gentle, coordinated reviews tailored for elderly patients and families." },
          { title: "Paediatric & Family Care", detail: "Approachable consultations covering common seasonal illnesses." },
        ],
      },
      {
        tab: "Diagnostics & Support",
        items: [
          { title: "Sample Collection Guidance", detail: "Coordinated lab referrals and timely interpretation of results." },
          { title: "Minor Dressing & Procedures", detail: "Clean outpatient dressings, injections, and routine clinical support." },
          { title: "WhatsApp Slot Confirmation", detail: "Prioritised appointment tokens to minimise waiting room time." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Patient Trust & Practice",
      offerings: "Consultations & Services",
      story: "About the Practice",
      gallery: "Inside the Clinic",
      reviews: "Patient Feedback",
      faq: "Appointments & Visit FAQ",
      location: "Clinic Hours & Directions",
    },
    faqs: [
      {
        q: "How do I book an appointment slot?",
        a: "Click Book Appointment to message us on WhatsApp with the patient's name and preferred time. We confirm your token promptly.",
      },
      {
        q: "Should I bring past prescriptions or lab reports?",
        a: "Yes. Carrying recent reports and current medication lists helps the doctor review your history accurately.",
      },
      {
        q: "Are walk-in patients seen?",
        a: "Walk-in visits are welcome during clinic hours, though booking on WhatsApp helps reduce waiting time.",
      },
      {
        q: "Which payment modes are accepted?",
        a: "UPI, debit and credit cards, and cash are accepted at the reception desk.",
      },
    ],
  },
  general: {
    key: "general",
    label: "Local Business",
    schemaType: "LocalBusiness",
    ctaPrimary: "Enquire on WhatsApp",
    ctaSecondary: "Call",
    offeringsTitle: "Services & Offerings",
    offeringsSubtitle: "Dependable neighbourhood service with direct WhatsApp coordination and clear timelines.",
    offeringTabs: [
      {
        tab: "Core Services",
        items: [
          { title: "Initial Consultation", detail: "Direct discussion of your requirements with clear scope and next steps." },
          { title: "Standard Service Delivery", detail: "Consistent execution backed by local reputation and follow-through." },
          { title: "Express Assistance", detail: "Priority scheduling when timelines are tight." },
        ],
      },
      {
        tab: "Custom Requests",
        items: [
          { title: "Tailored Packages", detail: "Flexible service combinations matched to household or business needs." },
          { title: "On-Site or In-Store Support", detail: "Convenient coordination directly from our neighbourhood location." },
          { title: "Quality Check & Handover", detail: "Clear walkthrough before wrap-up so everything meets expectations." },
        ],
      },
      {
        tab: "Ongoing Support",
        items: [
          { title: "Scheduled Maintenance", detail: "Periodic check-ins and repeat bookings handled over one message." },
          { title: "Direct Phone & WhatsApp Desk", detail: "Speak directly with our team without automated call queues." },
          { title: "Local Neighbourhood Access", detail: "Easy directions, clear working hours, and prompt responses." },
        ],
      },
    ],
    sectionTitles: {
      proof: "Verified Local Trust",
      offerings: "Services & Offerings",
      story: "About Us",
      gallery: "Inside Our Space",
      reviews: "Customer Notes",
      faq: "Common Questions",
      location: "Hours & Directions",
    },
    faqs: [
      {
        q: "How quickly can I get a response on WhatsApp?",
        a: "Message us anytime during working hours and our team replies directly with available slots and next steps.",
      },
      {
        q: "Can I visit in person without an appointment?",
        a: "Walk-in visits are welcome during open hours, and messaging ahead helps us prepare for your requirement.",
      },
      {
        q: "Do you handle custom or bulk requests?",
        a: "Yes. Share your requirements on WhatsApp or call us to discuss tailored arrangements.",
      },
      {
        q: "What payment options do you accept?",
        a: "UPI, major cards, and cash are accepted.",
      },
    ],
  },
};

export function getNicheRecipe(nicheOrCategory: string): NicheRecipe {
  const key = resolveNicheKey(nicheOrCategory);
  return NICHE_RECIPES[key];
}

function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Hairline-inspired MIT-safe animated isometric SVG line art for missing-photo slots.
 * Uses CSS custom properties (--ds-accent, --ds-border, --ds-ink) so it adapts to any DesignStyle.
 */
export function hairlineSvg(nicheKey: NicheKey): string {
  const strokeAccent = "var(--ds-accent, #2563eb)";
  const strokeMuted = "var(--ds-border, #cbd5e1)";
  const strokeInk = "var(--ds-ink, #0f172a)";

  const motifByNiche: Record<NicheKey, string> = {
    restaurant: `
      <ellipse cx="160" cy="124" rx="74" ry="26" stroke="${strokeInk}" stroke-width="1.4" fill="none" class="hl-draw" />
      <path d="M104 124 C104 82, 216 82, 216 124" stroke="${strokeAccent}" stroke-width="1.6" fill="none" class="hl-draw hl-delay-1" />
      <circle cx="160" cy="76" r="5" stroke="${strokeAccent}" stroke-width="1.5" fill="none" />
      <line x1="72" y1="90" x2="72" y2="154" stroke="${strokeMuted}" stroke-width="1.3" />
      <path d="M66 90 L66 110 M72 90 L72 110 M78 90 L78 110" stroke="${strokeMuted}" stroke-width="1.2" />
      <path d="M248 90 L248 154 M248 90 C255 98, 255 114, 248 122" stroke="${strokeMuted}" stroke-width="1.3" fill="none" />`,
    cafe: `
      <path d="M114 96 H202 V136 C202 154, 184 166, 158 166 C132 166, 114 154, 114 136 Z" stroke="${strokeInk}" stroke-width="1.5" fill="none" class="hl-draw" />
      <path d="M202 106 H216 C224 106, 224 132, 214 132 H202" stroke="${strokeAccent}" stroke-width="1.5" fill="none" class="hl-draw hl-delay-1" />
      <ellipse cx="158" cy="172" rx="64" ry="10" stroke="${strokeMuted}" stroke-width="1.3" fill="none" />
      <path d="M140 80 C135 68, 147 64, 142 52 M160 80 C155 68, 167 64, 162 52 M180 80 C175 68, 187 64, 182 52" stroke="${strokeAccent}" stroke-width="1.3" fill="none" class="hl-float" />`,
    dentist: `
      <path d="M126 84 C126 68, 148 64, 160 74 C172 64, 194 68, 194 84 C194 106, 184 126, 180 156 C178 166, 168 166, 164 148 L160 132 L156 148 C152 166, 142 166, 140 156 C136 126, 126 106, 126 84 Z" stroke="${strokeInk}" stroke-width="1.5" fill="none" class="hl-draw" />
      <path d="M142 92 Q160 104 178 92" stroke="${strokeAccent}" stroke-width="1.6" fill="none" class="hl-draw hl-delay-1" />
      <circle cx="160" cy="112" r="52" stroke="${strokeMuted}" stroke-width="1" stroke-dasharray="3 5" fill="none" />`,
    salon: `
      <rect x="118" y="60" width="84" height="114" rx="42" stroke="${strokeInk}" stroke-width="1.5" fill="none" class="hl-draw" />
      <rect x="128" y="70" width="64" height="94" rx="32" stroke="${strokeMuted}" stroke-width="1.1" stroke-dasharray="3 4" fill="none" />
      <path d="M138 144 L182 94 M182 144 L138 94" stroke="${strokeAccent}" stroke-width="1.4" class="hl-draw hl-delay-1" />
      <circle cx="136" cy="148" r="7" stroke="${strokeAccent}" stroke-width="1.3" fill="none" />
      <circle cx="184" cy="148" r="7" stroke="${strokeAccent}" stroke-width="1.3" fill="none" />`,
    spa: `
      <path d="M160 64 C178 88, 178 118, 160 136 C142 118, 142 88, 160 64 Z" stroke="${strokeAccent}" stroke-width="1.5" fill="none" class="hl-draw" />
      <path d="M160 136 C128 134, 106 114, 102 88 C128 92, 148 110, 160 136 Z" stroke="${strokeInk}" stroke-width="1.3" fill="none" class="hl-draw hl-delay-1" />
      <path d="M160 136 C192 134, 214 114, 218 88 C192 92, 172 110, 160 136 Z" stroke="${strokeInk}" stroke-width="1.3" fill="none" class="hl-draw hl-delay-1" />
      <ellipse cx="160" cy="156" rx="68" ry="14" stroke="${strokeMuted}" stroke-width="1.2" fill="none" />`,
    gym: `
      <line x1="92" y1="114" x2="228" y2="114" stroke="${strokeInk}" stroke-width="1.8" class="hl-draw" />
      <rect x="98" y="84" width="14" height="60" rx="3" stroke="${strokeAccent}" stroke-width="1.5" fill="none" class="hl-draw hl-delay-1" />
      <rect x="116" y="92" width="10" height="44" rx="2" stroke="${strokeInk}" stroke-width="1.3" fill="none" />
      <rect x="208" y="84" width="14" height="60" rx="3" stroke="${strokeAccent}" stroke-width="1.5" fill="none" class="hl-draw hl-delay-1" />
      <rect x="194" y="92" width="10" height="44" rx="2" stroke="${strokeInk}" stroke-width="1.3" fill="none" />
      <polygon points="160,64 206,158 114,158" stroke="${strokeMuted}" stroke-width="1" stroke-dasharray="3 4" fill="none" />`,
    lawyer: `
      <line x1="160" y1="62" x2="160" y2="162" stroke="${strokeInk}" stroke-width="1.5" class="hl-draw" />
      <line x1="106" y1="84" x2="214" y2="84" stroke="${strokeAccent}" stroke-width="1.5" class="hl-draw hl-delay-1" />
      <path d="M106 84 L92 124 H120 Z" stroke="${strokeInk}" stroke-width="1.2" fill="none" />
      <path d="M214 84 L200 124 H228 Z" stroke="${strokeInk}" stroke-width="1.2" fill="none" />
      <line x1="128" y1="162" x2="192" y2="162" stroke="${strokeAccent}" stroke-width="1.5" />`,
    coaching: `
      <path d="M96 78 C126 70, 148 76, 160 88 C172 76, 194 70, 224 78 V152 C194 144, 172 150, 160 162 C148 150, 126 144, 96 152 Z" stroke="${strokeInk}" stroke-width="1.5" fill="none" class="hl-draw" />
      <line x1="160" y1="88" x2="160" y2="162" stroke="${strokeAccent}" stroke-width="1.5" class="hl-draw hl-delay-1" />
      <line x1="112" y1="104" x2="144" y2="104" stroke="${strokeMuted}" stroke-width="1.2" />
      <line x1="112" y1="120" x2="144" y2="120" stroke="${strokeMuted}" stroke-width="1.2" />
      <line x1="176" y1="104" x2="208" y2="104" stroke="${strokeMuted}" stroke-width="1.2" />
      <line x1="176" y1="120" x2="208" y2="120" stroke="${strokeMuted}" stroke-width="1.2" />`,
    clinic: `
      <rect x="104" y="64" width="112" height="100" rx="10" stroke="${strokeInk}" stroke-width="1.4" fill="none" class="hl-draw" />
      <path d="M152 88 H168 V106 H186 V122 H168 V140 H152 V122 H134 V106 H152 Z" stroke="${strokeAccent}" stroke-width="1.5" fill="none" class="hl-draw hl-delay-1" />
      <polyline points="116,150 138,150 148,138 158,156 168,144 176,150 204,150" stroke="${strokeMuted}" stroke-width="1.2" fill="none" />`,
    general: `
      <polygon points="160,58 232,94 160,130 88,94" stroke="${strokeInk}" stroke-width="1.4" fill="none" class="hl-draw" />
      <polyline points="88,94 88,142 160,178 232,142 232,94" stroke="${strokeMuted}" stroke-width="1.3" fill="none" />
      <line x1="160" y1="130" x2="160" y2="178" stroke="${strokeAccent}" stroke-width="1.5" class="hl-draw hl-delay-1" />`,
  };

  return `<svg viewBox="0 0 320 220" width="100%" height="100%" role="img" aria-hidden="true" data-hairline="${escapeSvgText(nicheKey)}" style="display:block;max-width:100%;height:auto">
  <style>
    .hl-draw { stroke-dasharray: 420; stroke-dashoffset: 0; animation: hlTrace 3.2s ease-out both; }
    .hl-delay-1 { animation-delay: 0.25s; }
    .hl-float { animation: hlFloat 4.2s ease-in-out infinite; }
    @keyframes hlTrace { from { stroke-dashoffset: 420; } to { stroke-dashoffset: 0; } }
    @keyframes hlFloat { 0%, 100% { transform: translateY(0px); opacity: 0.85; } 50% { transform: translateY(-3px); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .hl-draw, .hl-float { animation: none !important; stroke-dashoffset: 0 !important; } }
  </style>
  <g opacity="0.35">
    <line x1="40" y1="48" x2="280" y2="48" stroke="${strokeMuted}" stroke-width="0.75" stroke-dasharray="2 6" />
    <line x1="40" y1="184" x2="280" y2="184" stroke="${strokeMuted}" stroke-width="0.75" stroke-dasharray="2 6" />
    <line x1="60" y1="32" x2="60" y2="196" stroke="${strokeMuted}" stroke-width="0.75" stroke-dasharray="2 6" />
    <line x1="260" y1="32" x2="260" y2="196" stroke="${strokeMuted}" stroke-width="0.75" stroke-dasharray="2 6" />
  </g>
  ${motifByNiche[nicheKey] ?? motifByNiche.general}
</svg>`;
}

export function signatureSpec(
  archetypeId: ArchetypeId,
  nicheKey: NicheKey,
  lead: SignatureLeadInput,
): SignatureSpec {
  const recipe = NICHE_RECIPES[nicheKey];
  const cityShort = (lead.city ?? "").split(",")[0]?.trim() || lead.city || "Local";
  const hasPhotos = Array.isArray(lead.photos) && lead.photos.length > 0;
  const fallbackSvg = !hasPhotos ? hairlineSvg(nicheKey) : undefined;

  if (archetypeId === "menu-first") {
    return {
      kind: "menu-ledger",
      title: recipe.offeringsTitle,
      label: `${recipe.label} Ledger · ${cityShort}`,
      ...(fallbackSvg ? { svgHtml: fallbackSvg } : {}),
    };
  }

  if (archetypeId === "offer-led") {
    return {
      kind: "ticket-stub",
      title: recipe.ctaPrimary,
      label: `Direct Pass · ${lead.name}`,
      ...(fallbackSvg ? { svgHtml: fallbackSvg } : {}),
    };
  }

  if (archetypeId === "minimal-swiss") {
    return {
      kind: "area-typography",
      title: cityShort.toUpperCase(),
      label: `${recipe.label} · ${cityShort}`,
      ...(fallbackSvg ? { svgHtml: fallbackSvg } : {}),
    };
  }

  if (archetypeId === "trust-first") {
    const isMedical = nicheKey === "dentist" || nicheKey === "clinic";
    return {
      kind: "comparison-card",
      title: isMedical ? "Consultation Overview" : `${recipe.label} Overview`,
      label: lead.rating && lead.rating > 0 ? `${lead.rating.toFixed(1)}★ Verified Record` : `${cityShort} Directory Record`,
      ...(fallbackSvg ? { svgHtml: fallbackSvg } : {}),
    };
  }

  if (!hasPhotos) {
    return {
      kind: "hairline-illustration",
      title: `${lead.name}`,
      label: `${recipe.label} · ${cityShort}`,
      svgHtml: hairlineSvg(nicheKey),
    };
  }

  if (archetypeId === "story-heritage") {
    return {
      kind: "area-typography",
      title: cityShort,
      label: recipe.sectionTitles.story,
    };
  }

  if (archetypeId === "editorial-split") {
    return {
      kind: "ticket-stub",
      title: recipe.ctaPrimary,
      label: `${recipe.label} · ${cityShort}`,
    };
  }

  return {
    kind: "menu-ledger",
    title: recipe.offeringsTitle,
    label: `${recipe.label} · ${cityShort}`,
  };
}

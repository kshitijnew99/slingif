import type { Metadata } from "next";
import Link from "next/link";
import { HomeSeoArticle } from "@/components/marketing/HomeSeoArticle";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from "@/lib/site";
import { brand } from "@/lib/brand";
import { HOME_FAQ } from "@/lib/faq";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { DashboardPreview } from "@/components/marketing/DashboardPreview";
import { FeaturesBento } from "@/components/marketing/FeaturesBento";
import { HeroCloud, SectionCloud } from "@/components/marketing/CloudDecor";
import { FaqList } from "@/components/marketing/FaqList";
import { ShieldArt } from "@/components/illustrations/Illustrations";
import { TOOL_PRICING } from "@/lib/pricing";
import { PLAYBOOKS } from "@/lib/playbooks";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import type { AuditResult, Lead } from "@/lib/types";

const NICHES = ["Dentist", "Salon", "Clinic", "Spa", "Gym", "Restaurant", "Cafe", "Lawyer", "Doctor", "Coaching"];

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: brand.url },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: brand.url,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: brand.heroImage, alt: `${brand.name}: ${brand.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [brand.heroImage],
  },
};

export default function HomePage() {
  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const sample = leads
    .map((l) => scoreLead(l, audits[l.id]))
    .sort((a, b) => b.score - a.score)[0];

  const tools = [
    {
      title: "Find Lead",
      heading: "Search a niche and a city, then keep the listings that matter",
      body: "Start from local businesses with reviews, and see the phone, the map pin, and whether a website exists.",
      image: "/brand/step-find-lead-matched.webp",
      alt: "Binoculars looking over a neighborhood map with shop pins",
      bullets: ["Search a niche and a city.", "Map, phone, reviews, and whether a site exists."],
    },
    {
      title: "Audit",
      heading: "Name the biggest gap on each business",
      body: "One sentence records the missing or weak website, so the later pitch names the actual gap.",
      image: "/brand/step-audit-matched.webp",
      alt: "Audit step with a performance gauge, a checklist, and a biggest-gap label",
      bullets: ["One biggest-gap sentence per business.", "See whether the site is missing, weak, or already in place."],
    },
    {
      title: "Ranking",
      heading: "Put the likeliest buyer at the top",
      body: "A 0–100 score orders the list, so weak or missing sites are the ones you review first.",
      image: "/brand/step-ranking-matched.webp",
      alt: "Ranking podium with a shop on first place and a score gauge",
      bullets: ["A 0–100 score puts the likeliest buyer first.", "Weak or missing sites rise to the top of the list."],
    },
    {
      title: "Build Demo",
      heading: "Turn the gap into a demo you can show",
      body: "Get a prompt for Lovable, Bolt, Claude Code, or Codex, and preview the demo in the app. Hosting stays with you.",
      image: "/brand/step-build-demo-matched.webp",
      alt: "Clay blocks assembling a demo website layout",
      bullets: ["A prompt for Lovable, Bolt, Claude Code, or Codex.", "An in-app preview. Hosting stays with you."],
    },
    {
      title: "Outreach",
      heading: "Draft the note, then send it yourself",
      body: "Write the first message in Hinglish or English for WhatsApp, email, or Instagram, plus a day-3 follow-up.",
      image: "/brand/step-outreach-matched.webp",
      alt: "A slingshot sending a message toward a phone and a local shop",
      bullets: ["Hinglish or English, WhatsApp, email, or Instagram.", "A first note and a day-3 follow-up you send yourself."],
    },
  ];

  return (
    <PublicShell>
      <link rel="preload" as="image" href={brand.heroSky} type="image/webp" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: brand.name,
                url: brand.url,
                description: brand.description,
              },
              {
                "@type": "SoftwareApplication",
                name: brand.name,
                url: brand.url,
                applicationCategory: "BusinessApplication",
                description: brand.description,
              },
              {
                "@type": "FAQPage",
                mainEntity: HOME_FAQ.map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: { "@type": "Answer", text: item.a },
                })),
              },
            ],
          }),
        }}
      />
      <section className="relative -mt-[4.5rem] overflow-hidden pt-[4.5rem]">
        <HeroCloud />
        <div className="relative z-10 mx-auto grid max-w-[1160px] items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="inline-flex rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[var(--ink)]">
              For freelancers selling websites to local businesses in India
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4rem)] leading-[1.05] text-[var(--ink)]">
              Find businesses without websites, then pitch a free demo.
            </h1>
            <p className="mt-5 max-w-xl rounded-2xl border border-white/70 bg-white/70 px-4 py-3 text-[15px] leading-relaxed text-[var(--body)] backdrop-blur">
              {brand.tagline}. Scrape a niche and a city, audit the gap, rank who is worth the work, build a demo prompt, and draft the WhatsApp note.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-full bg-[var(--blue)] px-5 py-3 text-sm font-semibold text-white">
                Start Free →
              </Link>
              <a href="#how-it-works" className="rounded-full border border-[var(--line-cool)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]">
                See How It Works
              </a>
            </div>
          </div>
          <div className="bg-transparent">
            <img
              src={brand.heroImage}
              alt={`${brand.name} clay illustration of a slingshot aimed at a local shop`}
              width={761}
              height={522}
              className="block h-full w-full object-cover mix-blend-multiply [mask-image:radial-gradient(ellipse_82%_78%_at_50%_50%,#000_62%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_82%_78%_at_50%_50%,#000_62%,transparent_100%)]"
            />
          </div>
        </div>
      </section>

      <div className="grid overflow-hidden">
        <img
          src={brand.workspaceNichesBg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          width={2208}
          height={1056}
          className="pointer-events-none col-start-1 row-start-1 h-auto w-full self-end"
        />
        <div className="relative z-10 col-start-1 row-start-1">
          <section className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 lg:py-24">
            <h2 className="font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">The workspace, on sample data</h2>
            <p className="mt-3 max-w-2xl text-[var(--body)]">Tabs switch the same five jobs the dashboard runs. The businesses are the seeded Bandra dentists.</p>
            <div className="mt-8">
              <DashboardPreview />
            </div>
          </section>

          <section className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">Niches this pipeline is built for</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {NICHES.map((n) => (
                <span key={n} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--ink)] ring-1 ring-[var(--line)]">
                  {n}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section id="features" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">Features</p>
        <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">From a city search to a note you can send.</h2>
        <p className="mt-3 max-w-2xl text-[var(--body)]">Find the businesses, see the gap, and leave with a draft. The pictures below use the seeded Bandra demo.</p>
        <div className="mt-8">
          <FeaturesBento />
        </div>
        </div>
      </section>

      <div className="relative overflow-hidden">
        <img
          src={brand.compareModulesBg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          width={2480}
          height={2480}
          className="pointer-events-none absolute inset-0 h-full w-full object-fill"
        />
      <section id="compare" className="relative z-10 mx-auto max-w-[1160px] px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto w-full max-w-[880px]">
          <img
            src={brand.compareArt}
            alt="Manual hunting shown as a tangled search, beside one pipeline that launches a website demo"
            width={2080}
            height={1136}
            className="mx-auto block h-auto w-full mix-blend-multiply"
          />
          <div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-10">
            <div className="md:px-2">
              <h2 className="font-display text-[1.75rem] leading-tight text-[var(--ink)] sm:text-[2rem]">Manual hunting</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--body)]">
                <li>Google Maps tabs, copied by hand into a sheet.</li>
                <li>No audit, so every listing looks equally worth a message.</li>
                <li>A generic pitch that never names the gap.</li>
              </ul>
            </div>
            <div className="md:px-2">
              <h2 className="font-display text-[1.75rem] leading-tight text-[var(--ink)] sm:text-[2rem]">One pipeline</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--body)]">
                <li>Ranked leads, with the weak or missing site scored first.</li>
                <li>A rupee estimate labelled as a pitch figure.</li>
                <li>A demo-first WhatsApp pitch in Hinglish or English.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative z-10 mx-auto max-w-[1160px] scroll-mt-24 px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.6rem)] text-[var(--ink)]">Five steps from a local search to a sent note.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted-ink)] sm:text-base">
            Find businesses without websites, audit the gap, rank who is worth the work, build a demo, and draft the outreach.
          </p>
        </div>
        <div className="mt-10 space-y-10">
          {tools.map((tool, i) => (
            <article key={tool.title} className="grid items-stretch gap-4 md:grid-cols-2">
              <div className={`flex w-full flex-col bg-transparent p-2 md:w-[92%] md:self-center md:justify-self-center ${i % 2 ? "md:order-2" : ""}`}>
                <p className="text-xs font-medium text-[var(--muted-ink)]">{tool.title}</p>
                <h3 className="mt-2 font-display text-[1.45rem] leading-tight text-[var(--ink)] sm:text-[1.65rem]">{tool.heading}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted-ink)]">{tool.body}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-[var(--body)]">
                  {tool.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-0.5 text-[var(--blue)]" aria-hidden="true">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ink)] hover:text-[var(--blue)]">
                  Explore {tool.title} →
                </Link>
              </div>
              <div className={`relative min-h-[240px] bg-transparent md:min-h-[280px] ${i % 2 ? "md:order-1" : ""}`}>
                <img src={tool.image} alt={tool.alt} className="absolute inset-0 h-full w-full object-contain" />
              </div>
            </article>
          ))}
        </div>
      </section>
      </div>

      {sample && (
        <section className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6">
          <div className="rounded-[24px] border border-[var(--line)] bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-ink)]">Sample result · demo data</p>
            <h2 className="mt-2 font-display text-3xl text-[var(--ink)]">{sample.name}</h2>
            <p className="mt-2 text-sm text-[var(--body)]">
              {sample.rating}★ · {sample.reviewsCount} reviews · {sample.address}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--body)]">{sample.audit.biggestGap}</p>
            <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
              Estimated ₹{sample.audit.estLostRevenuePerMonth.toLocaleString("en-IN")} / month
              <span className="ml-2 font-normal text-[var(--muted-ink)]">Sales estimate, not measured revenue.</span>
            </p>
            <div className="mt-4 rounded-2xl bg-[var(--cream)] p-4 text-sm">
              Demo preview: {sample.name} · Book on WhatsApp · {sample.reviewsCount} reviews
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-[var(--pale)] p-4 text-xs leading-relaxed">
{`Hi there

Bandra, Mumbai mein dentist options dekh raha tha aur aapki ${sample.name} sabse top ratings mein aayi — ${sample.rating}★ aur ${sample.reviewsCount}+ reviews

Ek baat noticed ki: ${sample.audit.biggestGap}`}
            </pre>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-[var(--ink)]">Built for</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            ["Freelance web designer", "One person finding the next local client between projects."],
            ["Small studio", "A short list, ranked, so the team builds for the strongest gap first."],
            ["First website offer", "A demo and a draft, before any price is discussed on WhatsApp."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-[20px] border border-[var(--line)] bg-white p-4">
              <div className="font-semibold text-[var(--ink)]">{t}</div>
              <p className="mt-2 text-sm text-[var(--body)]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="playbooks" className="scroll-mt-24 bg-[#f7f7f7]">
        <div className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6">
        <h2 className="font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">Playbooks</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {PLAYBOOKS.map((p) => (
            <Link key={p.slug} href={`/playbooks/${p.slug}`} className="rounded-[20px] border border-[var(--line)] bg-white p-5">
              <div className="font-display text-xl text-[var(--ink)]">{p.title}</div>
              <p className="mt-2 text-sm text-[var(--body)]">{p.description}</p>
            </Link>
          ))}
        </div>
        </div>
      </section>

      <section id="pricing" className="relative scroll-mt-24 overflow-hidden">
        <SectionCloud />
        <div className="relative z-10 mx-auto max-w-[980px] px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="text-center font-display text-[clamp(1.8rem,3.4vw,2.5rem)] text-[var(--ink)]">Start with the free demo run.</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-relaxed text-[var(--muted-ink)]">{TOOL_PRICING.note}</p>
          <div className="mt-10 overflow-x-auto rounded-[24px] border border-white/80 bg-white/90 shadow-soft">
            <table className="w-full min-w-[680px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="w-[34%] px-5 pb-4 pt-8 text-left align-bottom text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-ink)]">
                    Features
                  </th>
                  {TOOL_PRICING.columns.map((c) => {
                    const popular = "popular" in c && c.popular;
                    return (
                      <th key={c.id} className="px-4 pb-4 pt-8 text-center align-bottom font-normal">
                        {popular ? (
                          <span className="mb-2 inline-block rounded-full bg-[var(--blue)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            Most Popular
                          </span>
                        ) : (
                          <span className="mb-2 inline-block h-[18px]" aria-hidden="true" />
                        )}
                        <div className="text-sm font-semibold text-[var(--ink)]">{c.name}</div>
                        <div className="mt-1 font-display text-[1.75rem] leading-none text-[var(--ink)]">{c.price}</div>
                        <div className="mt-1.5 text-xs text-[var(--muted-ink)]">{c.blurb}</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {TOOL_PRICING.groups.map((g) => (
                  <FragmentGroup key={g.name} name={g.name} rows={g.rows} />
                ))}
                <tr className="border-t border-[var(--line)]">
                  <td className="px-5 py-5" />
                  {TOOL_PRICING.columns.map((c) => {
                    const popular = "popular" in c && c.popular;
                    return (
                      <td key={c.id} className="px-4 py-5 text-center">
                        <Link
                          href={c.id === "free" ? "/demo" : "/signup"}
                          className={`inline-flex min-w-[132px] items-center justify-center rounded-full px-4 py-2 text-sm font-semibold ${
                            popular
                              ? "bg-[var(--blue)] text-white hover:opacity-90"
                              : "border border-[var(--line-cool)] bg-white text-[var(--ink)] hover:border-[var(--blue)]"
                          }`}
                        >
                          Choose →
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <SectionCloud />
        <div className="relative z-10 mx-auto grid max-w-[1160px] items-start gap-6 px-4 py-12 sm:px-6 md:grid-cols-[220px_1fr]">
          <ShieldArt className="w-full" />
          <div>
            <h2 className="font-display text-3xl text-[var(--ink)]">Questions</h2>
            <div className="mt-4">
              <FaqList />
            </div>
          </div>
        </div>
      </section>

      <HomeSeoArticle />

      <section className="relative overflow-hidden">
        <SectionCloud />
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 pb-10 sm:px-6">
          <div className="rounded-[24px] bg-[var(--ink)] px-6 py-10 text-white">
            <h2 className="font-display text-3xl">Run the Bandra demo, then your own niche.</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-full bg-[var(--blue)] px-5 py-3 text-sm font-semibold">
                Start Free →
              </Link>
              <Link href="/demo" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]">
                Open the demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

function PlanMark({ included }: { included: boolean }) {
  if (!included) {
    return (
      <span className="text-sm text-[var(--muted-ink)]" aria-label="Not included">
        ×
      </span>
    );
  }
  return (
    <span
      className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] bg-[var(--blue)] text-[10px] font-bold text-white"
      aria-label="Included"
    >
      ✓
    </span>
  );
}

function FragmentGroup({
  name,
  rows,
}: {
  name: string;
  rows: readonly { label: string; free: boolean; pro: boolean; studio: boolean }[];
}) {
  return (
    <>
      <tr className="border-t border-[var(--line)]">
        <td colSpan={4} className="px-5 pb-2 pt-4 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-ink)]">
          {name}
        </td>
      </tr>
      {rows.map((r) => (
        <tr key={r.label} className="border-t border-[var(--line)]">
          <td className="px-5 py-3 text-left text-[var(--body)]">{r.label}</td>
          <td className="px-4 py-3 text-center">
            <PlanMark included={r.free} />
          </td>
          <td className="px-4 py-3 text-center">
            <PlanMark included={r.pro} />
          </td>
          <td className="px-4 py-3 text-center">
            <PlanMark included={r.studio} />
          </td>
        </tr>
      ))}
    </>
  );
}

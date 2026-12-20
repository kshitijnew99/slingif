import Link from "next/link";
import { useTranslations } from "next-intl";

export function HomeSeoArticle() {
  const t = useTranslations("homeSeo");
  const paragraphs = t.raw("paragraphs") as string[];
  const niches = t.raw("niches") as Array<{ name: string; body: string }>;

  return (
    <section id="guide" className="mx-auto max-w-[68ch] px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">{t("kicker")}</p>
      <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">{t("title")}</h2>
      <div className="mt-5 space-y-4 text-base leading-[1.6] text-[var(--body)]">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <h2 className="mt-12 font-display text-[clamp(1.75rem,3vw,2.25rem)] text-[var(--ink)]">{t("nichesHeading")}</h2>
      <p className="mt-4 text-base leading-[1.6] text-[var(--body)]">{t("nichesIntro")}</p>
      <div className="mt-8 space-y-8">
        {niches.map((niche) => (
          <article key={niche.name}>
            <h3 className="font-display text-2xl text-[var(--ink)]">{niche.name}</h3>
            <p className="mt-2 text-base leading-[1.6] text-[var(--body)]">{niche.body}</p>
          </article>
        ))}
      </div>

      <h2 className="mt-12 font-display text-[clamp(1.75rem,3vw,2.25rem)] text-[var(--ink)]">{t("closingHeading")}</h2>
      <div className="mt-4 space-y-4 text-base leading-[1.6] text-[var(--body)]">
        <p>{t("closingBody")}</p>
        <p className="text-sm leading-relaxed">
          <Link href="/small-business-lead-generation" className="font-semibold text-[var(--blue)] hover:underline">
            Small business lead generation
          </Link>
          {" · "}
          <Link href="/tools/businesses-near-me-without-website" className="font-semibold text-[var(--blue)] hover:underline">
            Businesses without websites near me
          </Link>
          {" · "}
          <Link href="/local-business-leads" className="font-semibold text-[var(--blue)] hover:underline">
            Local business leads
          </Link>
          {" · "}
          <Link href="/without-website/restaurants" className="font-semibold text-[var(--blue)] hover:underline">
            Restaurants without websites
          </Link>
          {" · "}
          <Link href="/playbooks/how-to-find-businesses-without-websites" className="font-semibold text-[var(--blue)] hover:underline">
            How to find businesses without websites
          </Link>
          {" · "}
          <Link href="/playbooks/how-to-get-web-design-clients" className="font-semibold text-[var(--blue)] hover:underline">
            How to get web design clients
          </Link>
        </p>
      </div>
    </section>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PLAYBOOKS, playbookBySlug } from "@/lib/playbooks";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { PageArt } from "@/components/marketing/PageArt";

const PLAYBOOK_ART: Record<string, { src: string; alt: string }> = {
  "whatsapp-pitch-structure": {
    src: "/brand/page-playbook-whatsapp.webp",
    alt: "A phone with message bubbles, follow-up calendars, and a map of local shops",
  },
  "picking-a-niche-and-city": {
    src: "/brand/page-playbook-niche.webp",
    alt: "A map of local shops marked for a niche and a city",
  },
  "pricing-the-website-offer": {
    src: "/brand/page-playbook-pricing.webp",
    alt: "A price tag, rupee coins, and a handshake beside a local shop",
  },
};

export function generateStaticParams() {
  return PLAYBOOKS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = playbookBySlug(slug);
  return pageMeta(book?.title ?? "Playbook", book?.description ?? `Playbook for ${brand.name}.`, `/playbooks/${slug}`);
}

export default async function PlaybookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = playbookBySlug(slug);
  if (!book) notFound();
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link href="/#playbooks" className="text-sm font-semibold text-[var(--blue)]">
          Playbooks
        </Link>
        <h1 className="mt-3 font-display text-4xl text-[var(--ink)]">{book.title}</h1>
        <p className="mt-3 text-[var(--body)]">{book.description}</p>
        {PLAYBOOK_ART[book.slug] && <PageArt src={PLAYBOOK_ART[book.slug].src} alt={PLAYBOOK_ART[book.slug].alt} />}
        {book.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="font-display text-2xl text-[var(--ink)]">{s.h}</h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--body)]">{s.p}</p>
          </section>
        ))}
      </article>
    </PublicShell>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PLAYBOOKS, playbookBySlug } from "@/lib/playbooks";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";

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
        {book.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="font-display text-2xl text-[var(--ink)]">{s.h}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--body)]">{s.p}</p>
          </section>
        ))}
      </article>
    </PublicShell>
  );
}

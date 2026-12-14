import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Terms", `Terms for using the ${brand.name} demo.`, "/terms");

export default function TermsPage() {
  // TODO(legal-review): replace this draft with reviewed legal copy before a public launch.
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Terms & conditions</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">Last updated 12 December 2026</p>
        <PageArt src="/brand/page-terms.webp" alt="A checked scroll beside a local shop and a pen" />
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">1. The tool</h2>
        <p className="mt-2">{brand.name} helps a freelancer find public local-business listings, audit websites, rank prospects, draft a site prompt, and draft outreach.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">2. Public listings</h2>
        <p className="mt-2">You may use public business details to prepare a relevant pitch. You must follow the rules of the channel you use to contact a business.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">3. Outreach responsibility</h2>
        <p className="mt-2">The tool does not send WhatsApp, email, or Instagram messages. You send them, and you are responsible for consent, frequency, and content.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">4. Estimates</h2>
        <p className="mt-2">Lost-revenue figures and scores are aids for choosing a prospect. They are not financial advice and not measured revenue.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">5. Demo hosting</h2>
        <p className="mt-2">Website generation and hosting happen in tools outside this product.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">6. Payments</h2>
        <p className="mt-2">This version does not process payments, subscriptions, or the ₹15,000 website fee.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">7. Demo sign-in</h2>
        <p className="mt-2">Sign-in in this version is a local demo flag. It is not a secure account system.</p>
      </article>
    </PublicShell>
  );
}

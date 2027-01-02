import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";
import { SeoBreadcrumbs, SeoCtaBanner, SeoFaqSection, SeoStructuredData } from "@/components/marketing/SeoPageBlocks";

const FAQ = [
  {
    q: "Why does a demo-first pitch get better replies than sending a portfolio link?",
    a: "Local business owners rarely browse freelancer portfolios. When they open a 30-second preview built around their own name, reviews, and neighbourhood, they immediately see what customers are missing today.",
  },
  {
    q: "When should I mention my one-time website price?",
    a: "Keep the first WhatsApp note focused on their rating, one specific gap, and the free demo link—ask only for a YES/NO reply. Save your configured one-time (zero monthly fee) offer for your email draft or after they view the demo.",
  },
  {
    q: "How do I generate a demo quickly for a prospect?",
    a: "Inside Slingif’s Build step, copy the structured prompt into Lovable, Bolt, Claude Code, or Codex, review the preview, and host the static demo on your own link before opening WhatsApp.",
  },
] as const;

const BREADCRUMBS = [
  { name: "Home", path: "/" },
  { name: "Playbooks", path: "/#playbooks" },
  { name: "How to get web design clients", path: "/playbooks/how-to-get-web-design-clients" },
] as const;

export const metadata = pageMeta(
  "How to get web design clients",
  "How to get web design clients by targeting businesses without websites, auditing one visible gap, building a quick preview demo, and sending a manual WhatsApp note.",
  "/playbooks/how-to-get-web-design-clients",
  {
    englishOnly: true,
    keywords: [
      "how to get web design clients",
      "web design leads",
      "local business leads",
      "small business lead generation",
    ],
  },
);

export default function HowToGetWebDesignClientsPlaybook() {
  return (
    <PublicShell bgClassName="bg-white">
      <SeoStructuredData breadcrumbs={BREADCRUMBS} faq={FAQ} />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <SeoBreadcrumbs items={BREADCRUMBS} />
        <h1 className="font-display text-4xl text-[var(--ink)]">How to get web design clients</h1>
        <p className="mt-4">
          Landing freelance web design clients rarely requires complex ad funnels. It requires reaching established{" "}
          <Link href="/local-business-leads" className="font-semibold text-[var(--blue)] hover:underline">
            local business leads
          </Link>{" "}
          who already have customers, pointing to one clear gap, and letting them click a live demo tailored to their shop.
        </p>
        <PageArt src="/brand/page-playbook-web-clients.webp" width={1920} height={1280} priority alt="A web designer and local shop owner shaking hands beside a demo preview and WhatsApp bubble" />

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Step 1: Start with proof the owner recognises</h2>
        <p className="mt-3">
          Open your first note with their locality, Google rating, and review count. That single line proves you actually looked up their business instead of blasting 200 shops with the same template. You can test that structure right now in our{" "}
          <Link href="/tools/pitch-generator" className="font-semibold text-[var(--blue)] hover:underline">
            WhatsApp pitch generator
          </Link>
          .
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Step 2: Name one gap and show the demo first</h2>
        <p className="mt-3">
          Attach one concrete audit sentence—such as zero website presence or missing WhatsApp booking—and include your 30-second demo link. Keep the ask small (&ldquo;Reply YES if interested&rdquo;), use Hinglish or English to match how the business writes, and send a polite day-3 follow-up noting the sales estimate plainly as an estimate.
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Step 3: Keep pricing clean after interest</h2>
        <p className="mt-3">
          Once an owner sees the preview and replies positively, present your focused one-time website launch price with zero monthly tool confusion—mobile layout, WhatsApp CTA, services, reviews, and map pin—keeping hosting and final payments directly under your agreement.
        </p>

        <SeoFaqSection items={FAQ} />

        <SeoCtaBanner
          heading="See the full workflow from search to WhatsApp draft"
          body="Walk through the Bandra demo, try our near-me finder tool, or read how we uncover missing websites."
          links={[
            { href: "/tools/businesses-near-me-without-website", label: "Near-me finder tool" },
            { href: "/small-business-lead-generation", label: "Lead gen pipeline" },
          ]}
        />
      </article>
      </main>
    </PublicShell>
  );
}

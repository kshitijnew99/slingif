import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Privacy", `How ${brand.name} handles local data in this version.`, "/privacy");

export default function PrivacyPage() {
  // TODO(legal-review): replace this draft with reviewed legal copy before a public launch.
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Privacy</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">Last updated 12 December 2026</p>
        <PageArt src="/brand/page-privacy.webp" alt="A shop with a lock, a shield, and a key" />
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">1. What this version stores</h2>
        <p className="mt-2">This version keeps the demo session, onboarding answers, settings, and the current run in your browser’s localStorage. It does not create a server account.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">2. Public business data</h2>
        <p className="mt-2">Live searches read public business listings: name, category, address, phone, website, rating, and reviews. Seeded demo businesses are sample records for the Bandra walkthrough.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">3. API keys</h2>
        <p className="mt-2">Apify and PageSpeed keys, when used, stay in the local environment file on the machine running the app. This version does not ask you to paste keys into the browser, and settings only show whether a key is configured.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">4. Passwords</h2>
        <p className="mt-2">The sign-in form does not store or send the password you type. The demo session only records the email you entered.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">5. Outreach</h2>
        <p className="mt-2">Messages are drafts. You choose whether to send them, and you are responsible for that contact.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">6. Estimates</h2>
        <p className="mt-2">Rupee figures are sales estimates, not measured revenue.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">7. Payments</h2>
        <p className="mt-2">This version does not take payments.</p>
      </article>
    </PublicShell>
  );
}

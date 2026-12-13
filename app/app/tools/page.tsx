import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { AuditArt, OutreachArt, RankArt } from "@/components/illustrations/Illustrations";

export const metadata = pageMeta("Free tools", "Website audit preview, lost-revenue calculator, and WhatsApp pitch generator.", "/tools");

const TOOLS = [
  { href: "/tools/website-audit", title: "Website audit", body: "Enter a business website and see the audit rules applied to that URL.", art: <AuditArt className="h-32 w-full" /> },
  { href: "/tools/lost-revenue-calculator", title: "Lost revenue calculator", body: "Estimate monthly rupees from review count and whether a site exists.", art: <RankArt className="h-32 w-full" /> },
  { href: "/tools/pitch-generator", title: "Pitch generator", body: "Turn a name, rating, reviews, and one gap into a WhatsApp first message.", art: <OutreachArt className="h-32 w-full" /> },
];

export default function ToolsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Free tools</h1>
        <p className="mt-3 max-w-2xl text-[var(--body)]">Small pieces of the same pipeline, usable without signing in. Results are aids for a pitch, not a full client report.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.href} href={t.href} className="rounded-[20px] border border-[var(--line)] bg-white p-4">
              {t.art}
              <h2 className="mt-3 font-display text-2xl text-[var(--ink)]">{t.title}</h2>
              <p className="mt-2 text-sm text-[var(--body)]">{t.body}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 rounded-[20px] bg-[var(--pale)] p-6">
          <h2 className="font-display text-2xl text-[var(--ink)]">Why these exist</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">A freelancer can check one site, estimate the pitch figure, or draft one message before running a full niche and city. The full run still lives in the workspace.</p>
          <Link href="/signup" className="mt-4 inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
            Start Free →
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}

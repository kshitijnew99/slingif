import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";
import { PublicShell } from "@/components/marketing/PublicChrome";

export const metadata = pageMeta("Free tools", "Website audit preview, lost-revenue calculator, and WhatsApp pitch generator.", "/tools");

const TOOLS = [
  {
    href: "/tools/website-audit",
    title: "Website audit",
    body: "Enter a business website and see the audit rules applied to that URL.",
    image: "/brand/tool-website-audit.webp",
    alt: "A browser window, magnifying glass, gauge, and checklist",
  },
  {
    href: "/tools/lost-revenue-calculator",
    title: "Lost revenue calculator",
    body: "Estimate monthly rupees from review count and whether a site exists.",
    image: "/brand/tool-lost-revenue.webp",
    alt: "A leaking bucket beside coins, a calculator, and a small shop",
  },
  {
    href: "/tools/pitch-generator",
    title: "Pitch generator",
    body: "Turn a name, rating, reviews, and one gap into a WhatsApp first message.",
    image: "/brand/tool-pitch-generator.webp",
    alt: "A slingshot, pencil, message bubble, and phone",
  },
];

export default function ToolsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Free tools</h1>
        <p className="mt-3 max-w-2xl text-[var(--body)]">Small pieces of the same pipeline, usable without signing in. Results are aids for a pitch, not a full client report.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.href} href={t.href} className="overflow-hidden rounded-[20px] border border-[#E5E7EB] bg-white">
              <div className="flex h-[220px] items-center justify-center bg-[#eef2f6]">
                <img src={t.image} alt={t.alt} className="h-full w-full object-contain" />
              </div>
              <div className="px-6 pb-6 pt-5">
                <h2 className="text-[1.35rem] font-semibold leading-snug text-[#111827]">{t.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">{t.body}</p>
              </div>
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

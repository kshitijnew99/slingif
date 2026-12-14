import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { AuditForm } from "@/components/marketing/AuditForm";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Website audit", "Audit a business website with the same rules as the pipeline.", "/tools/website-audit");

export default function AuditToolPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Website audit</h1>
        <p className="mt-3 text-sm text-[var(--body)]">Sends the URL through the existing audit route. A PageSpeed score appears only when the speed key is configured. Otherwise the gaps still come from the same rules.</p>
        <PageArt src="/brand/page-website-audit.webp" alt="A browser with a speed gauge, a magnifying glass, and a checklist" />
        <div className="mt-6">
          <AuditForm />
        </div>
      </div>
    </PublicShell>
  );
}

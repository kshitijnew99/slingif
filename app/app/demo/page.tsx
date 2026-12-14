import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { DemoWalkthrough } from "@/components/marketing/DemoWalkthrough";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Demo", "Walk through the seeded Bandra dentist run.", "/demo");

export default function DemoPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Seeded demo run</h1>
        <p className="mt-2 text-sm text-[var(--body)]">Twelve Bandra dentists, read only. This is sample data, not a live scrape.</p>
        <PageArt src="/brand/page-demo.webp" alt="Local shops beside a website preview, with a clay figure aiming a slingshot" />
        <div className="mt-6">
          <DemoWalkthrough />
        </div>
      </div>
    </PublicShell>
  );
}

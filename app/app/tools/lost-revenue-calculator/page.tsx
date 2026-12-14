import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { CalculatorForm } from "@/components/marketing/CalculatorForm";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Lost revenue calculator", "Estimate monthly rupees left on the table from reviews and website presence.", "/tools/lost-revenue-calculator");

export default function CalculatorPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Lost revenue calculator</h1>
        <p className="mt-3 text-sm text-[var(--body)]">Uses the live audit estimate: at least ₹20,000, plus reviews × 400, plus ₹30,000 when there is no website.</p>
        <PageArt src="/brand/page-lost-revenue.webp" alt="A calculator beside a cracked bucket of rupee coins and a local shop" />
        <div className="mt-6">
          <CalculatorForm />
        </div>
      </div>
    </PublicShell>
  );
}

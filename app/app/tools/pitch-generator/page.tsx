import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { PitchForm } from "@/components/marketing/PitchForm";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Pitch generator", "Draft a WhatsApp first message from a business name, rating, reviews, and gap.", "/tools/pitch-generator");

export default function PitchPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-[960px] px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Pitch generator</h1>
        <p className="mt-3 text-sm text-[var(--body)]">Uses the same WhatsApp first-message template as Outreach. Replace the demo link before you send.</p>
        <PageArt src="/brand/page-pitch-generator.webp" alt="A clay figure sending a pencil toward a message bubble, a phone, and a shop" />
        <div className="mt-6">
          <PitchForm />
        </div>
      </div>
    </PublicShell>
  );
}

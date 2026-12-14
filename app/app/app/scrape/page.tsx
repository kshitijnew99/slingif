"use client";

import { useRouter } from "next/navigation";
import { Phase1Scrape } from "@/components/Phase1Scrape";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";

export default function ScrapePage() {
  const p = usePipeline();
  const router = useRouter();
  return (
    <div>
      <PageHead title="Scrape" subtitle="Find local businesses for a niche and a city." />
      <div className="mb-3 flex gap-2">
        {/* TODO: manual add is not part of this MVP */}
        <button type="button" disabled className="rounded-full bg-[var(--pale)] px-3 py-1 text-xs font-semibold text-[var(--muted-ink)]">Add manually</button>
        {/* TODO: CSV import is not part of this MVP */}
        <button type="button" disabled className="rounded-full bg-[var(--pale)] px-3 py-1 text-xs font-semibold text-[var(--muted-ink)]">Import CSV</button>
      </div>
      <Phase1Scrape
        key={`${p.niche}-${p.city}-${p.count}`}
        leads={p.leads}
        setLeads={(leads, niche, city, count) => p.setLeads(leads, niche, city, count)}
        onNext={() => router.push("/app/audit")}
        embedded
        defaults={{ niche: p.niche || "Dentist", city: p.city || "Bandra, Mumbai", count: p.count || 12 }}
      />
    </div>
  );
}

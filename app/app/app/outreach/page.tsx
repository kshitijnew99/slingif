"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Phase5Outreach } from "@/components/Phase5Outreach";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { scoreLead } from "@/lib/scoring";

export default function OutreachPage() {
  const p = usePipeline();
  const router = useRouter();
  const selected = useMemo(() => {
    if (!p.selectedId) return null;
    const lead = p.leads.find((l) => l.id === p.selectedId);
    const audit = p.audits[p.selectedId];
    if (!lead || !audit) return null;
    return scoreLead(lead, audit);
  }, [p.selectedId, p.leads, p.audits]);

  const queue = p.leads.filter((l) => p.audits[l.id]).slice(0, 8);

  return (
    <div>
      <PageHead title="Outreach" subtitle="Drafts stay editable. Send opens WhatsApp, mail, or Instagram." />
      <Phase5Outreach selected={selected} onPrev={() => router.push("/app/build")} embedded />
      <section className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
        <h2 className="text-sm font-semibold">Queue</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {queue.map((l) => (
            <li key={l.id} className="flex justify-between">
              <Link href={`/app/leads/${l.id}`}>{l.name}</Link>
              <span className="text-xs text-[var(--muted-ink)]">{p.meta[l.id]?.status ?? "New"}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
        <h2 className="text-sm font-semibold">Follow-ups due</h2>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">Leads marked Contacted appear on Home after three days. Nothing is sent automatically.</p>
      </section>
    </div>
  );
}

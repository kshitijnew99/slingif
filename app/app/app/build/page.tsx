"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Phase4Build } from "@/components/Phase4Build";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { scoreLead } from "@/lib/scoring";

export default function BuildPage() {
  const p = usePipeline();
  const router = useRouter();

  const selected = useMemo(() => {
    if (!p.selectedId) return null;
    const lead = p.leads.find((l) => l.id === p.selectedId);
    const audit = p.audits[p.selectedId];
    if (!lead || !audit) return null;
    return scoreLead(lead, audit);
  }, [p.selectedId, p.leads, p.audits]);

  return (
    <div>
      <PageHead
        title="Build"
        subtitle="Pick a design style, craft a tailored website prompt, and preview the demo live."
      />
      <Phase4Build
        selected={selected}
        selectedStyleId={selected ? p.selectedStyles[selected.id] : undefined}
        onSelectStyle={(styleId) => {
          if (selected) p.setLeadStyle(selected.id, styleId);
        }}
        selectedArchetypeId={selected ? p.selectedArchetypes[selected.id] : undefined}
        onSelectArchetype={(archetypeId) => {
          if (selected) p.setLeadArchetype(selected.id, archetypeId);
        }}
        onPrev={() => router.push("/app/rank")}
        onNext={() => router.push("/app/outreach")}
        onCopied={() => {
          if (selected) p.markBuilt(selected.id);
        }}
        embedded
      />
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { Phase2Audit } from "@/components/Phase2Audit";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";

export default function AuditPage() {
  const p = usePipeline();
  const router = useRouter();

  return (
    <div>
      <PageHead title="Audit" subtitle="Review website gaps for the businesses from the current scrape." />
      <Phase2Audit
        leads={p.leads}
        audits={p.audits}
        setAudits={p.setAudits}
        onNext={() => router.push("/app/rank")}
        onPrev={() => router.push("/app/scrape")}
        embedded
      />
    </div>
  );
}

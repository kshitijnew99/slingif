import { Skeleton } from "@/components/ui/skeleton";

function PageHeadSkeleton({ withAction = false, pillWidth = "w-28" }: { withAction?: boolean; pillWidth?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-2">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="h-8 w-36 rounded-xl" />
        <Skeleton className="h-4 w-72 max-w-full rounded-lg" />
      </div>
      {withAction ? <Skeleton className={`h-9 ${pillWidth} rounded-full`} /> : null}
    </div>
  );
}

function PipelineRailSkeleton() {
  return (
    <div className="dash-card mb-5 flex items-center gap-2 overflow-hidden p-1.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex min-w-0 flex-1 items-center gap-2">
          <Skeleton className="h-9 w-full rounded-[14px]" />
          {i < 4 ? <Skeleton className="hidden h-px w-3 shrink-0 sm:block" /> : null}
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading dashboard home">
      <PageHeadSkeleton withAction pillWidth="w-32" />

      {/* 6-KPI bento grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="dash-card p-4">
            <Skeleton className="h-3 w-20 rounded" />
            <Skeleton className="mt-2.5 h-7 w-12 rounded-lg" />
            <Skeleton className="mt-2.5 h-3 w-24 rounded" />
          </div>
        ))}
      </div>

      {/* Pipeline progress ring + Run funnel 4 bars */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="dash-card flex items-center gap-5 p-5">
          <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-4 w-32 rounded" />
            <Skeleton className="h-3 w-full rounded" />
            <Skeleton className="h-3 w-3/4 rounded" />
            <Skeleton className="mt-1 h-3 w-28 rounded" />
          </div>
        </div>
        <div className="dash-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-3 w-32 rounded" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between gap-2">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-3 w-10 rounded" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active run + Outreach sequence */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="dash-card space-y-3 p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-3 w-32 rounded" />
            </div>
            <Skeleton className="h-3 w-20 rounded" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-[12px] border border-[var(--line)] p-3">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-44 rounded" />
                <Skeleton className="h-5 w-10 rounded-full" />
              </div>
              <Skeleton className="mt-2.5 h-1.5 w-full rounded-full" />
            </div>
          ))}
        </div>
        <div className="dash-card flex flex-col justify-between p-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-36 rounded" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Skeleton className="h-20 rounded-[12px]" />
              <Skeleton className="h-20 rounded-[12px]" />
            </div>
          </div>
          <Skeleton className="mt-4 h-3 w-24 rounded" />
        </div>
      </div>

      {/* Follow-ups + Activity */}
      <div className="dash-card space-y-2 p-5">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-4 w-80 max-w-full rounded" />
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-28 rounded" />
        <div className="dash-card divide-y divide-[var(--line)] overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3 px-4 py-3">
              <Skeleton className="h-4 w-56 max-w-[70%] rounded" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScrapeSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading scrape">
      <PageHeadSkeleton withAction pillWidth="w-32" />
      <PipelineRailSkeleton />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-7 w-40 rounded-full" />
        <Skeleton className="h-7 w-36 rounded-full" />
      </div>
      <div className="dash-card space-y-5 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-20 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <Skeleton className="h-10 w-36 rounded-full" />
        </div>
        <div className="grid gap-3 border-t border-[var(--line)] pt-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-[14px] border border-[var(--line)] p-3.5 space-y-2">
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
              <Skeleton className="h-3 w-2/3 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AuditSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading audit">
      <PageHeadSkeleton withAction pillWidth="w-28" />
      <PipelineRailSkeleton />
      <div className="dash-card space-y-2 p-4">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-28 rounded" />
          <Skeleton className="h-3 w-12 rounded" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <div className="dash-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <Skeleton className="h-5 w-44 rounded" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--line)] p-3.5">
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-48 max-w-full rounded" />
              <div className="flex flex-wrap gap-1.5">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RankSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading rank">
      <PageHeadSkeleton withAction pillWidth="w-32" />
      <PipelineRailSkeleton />
      <div className="dash-card flex flex-wrap items-center gap-3 p-3.5">
        <Skeleton className="h-4 w-16 rounded" />
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-44 rounded-full" />
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>
      <div className="dash-card space-y-3 p-4 sm:p-5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 rounded-[14px] border border-[var(--line)] p-3.5">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-52 max-w-full rounded" />
              <Skeleton className="h-3 w-36 rounded" />
            </div>
            <Skeleton className="h-6 w-12 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function BuildSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading build">
      <PageHeadSkeleton withAction pillWidth="w-48" />
      <PipelineRailSkeleton />
      <div className="dash-card grid gap-5 p-4 sm:p-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28 rounded" />
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-32 rounded" />
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-8 w-24 rounded-full" />
              ))}
            </div>
          </div>
          <Skeleton className="h-36 w-full rounded-xl" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 rounded-full" />
            <Skeleton className="h-10 w-28 rounded-full" />
          </div>
        </div>
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-44 rounded-full" />
            <Skeleton className="h-8 w-28 rounded-full" />
          </div>
          <Skeleton className="h-[420px] w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function OutreachSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading outreach">
      <PageHeadSkeleton />
      <PipelineRailSkeleton />
      <div className="dash-card space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
          <Skeleton className="h-8 w-36 rounded-full" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-60 rounded-2xl" />
          <Skeleton className="h-60 rounded-2xl" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="dash-card space-y-3 p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32 rounded" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3 py-1">
              <Skeleton className="h-4 w-48 rounded" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
        <div className="dash-card space-y-3 p-5">
          <Skeleton className="h-4 w-28 rounded" />
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-4/5 rounded" />
          <Skeleton className="mt-2 h-3.5 w-32 rounded" />
        </div>
      </div>
    </div>
  );
}

export function RunsSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading runs">
      <PageHeadSkeleton withAction pillWidth="w-36" />
      <Skeleton className="h-3 w-24 rounded" />
      <div className="grid gap-3 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="dash-card space-y-4 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-5 w-36 rounded" />
                <Skeleton className="h-3.5 w-44 rounded" />
              </div>
              <Skeleton className="h-6 w-12 rounded-full" />
            </div>
            <div className="flex items-center justify-between border-t border-[var(--line)] pt-3">
              <Skeleton className="h-3.5 w-32 rounded" />
              <Skeleton className="h-8 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading settings">
      <PageHeadSkeleton />
      <div className="dash-card flex max-w-3xl items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-[12px]" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="h-3 w-64 max-w-full rounded" />
          </div>
        </div>
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
      {[2, 3, 4].map((fieldCount, cardIdx) => (
        <div key={cardIdx} className="dash-card max-w-3xl space-y-4 p-5">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36 rounded" />
            <Skeleton className="h-3 w-56 rounded" />
          </div>
          <div className={`grid gap-4 ${fieldCount === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {Array.from({ length: fieldCount }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3.5 w-24 rounded" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
          {cardIdx === 2 ? (
            <div className="border-t border-[var(--line)] pt-4">
              <Skeleton className="h-10 w-32 rounded-full" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function BillingSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading billing">
      <PageHeadSkeleton withAction pillWidth="w-24" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="dash-card flex flex-col justify-between gap-4 p-5 lg:col-span-2">
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-24 rounded" />
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-8 w-24 rounded-lg" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-72 max-w-full rounded" />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
            <Skeleton className="h-9 w-44 rounded-full" />
            <Skeleton className="h-9 w-32 rounded-full" />
          </div>
        </div>
        <div className="dash-card space-y-4 p-5">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-28 rounded" />
            <Skeleton className="h-3.5 w-14 rounded" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-28 rounded" />
                <Skeleton className="h-3 w-12 rounded" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="dash-card space-y-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-40 rounded" />
            <Skeleton className="h-3 w-72 max-w-full rounded" />
          </div>
          <Skeleton className="h-9 w-48 rounded-full" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-[16px] border border-[var(--line)] p-5 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-20 rounded" />
                <Skeleton className="h-7 w-24 rounded" />
              </div>
              <Skeleton className="h-3 w-3/4 rounded" />
              <div className="space-y-2">
                <Skeleton className="h-3 w-5/6 rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
                <Skeleton className="h-3 w-4/5 rounded" />
              </div>
              <Skeleton className="h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Picks the exact content-matched skeleton for any /app/* pathname. */
export function DashboardSkeleton({ pathname }: { pathname: string }) {
  if (pathname.startsWith("/app/settings/billing")) return <BillingSkeleton />;
  if (pathname.startsWith("/app/settings")) return <SettingsSkeleton />;
  if (pathname.startsWith("/app/scrape")) return <ScrapeSkeleton />;
  if (pathname.startsWith("/app/audit")) return <AuditSkeleton />;
  if (pathname.startsWith("/app/rank") || pathname.startsWith("/app/leads")) return <RankSkeleton />;
  if (pathname.startsWith("/app/build")) return <BuildSkeleton />;
  if (pathname.startsWith("/app/outreach")) return <OutreachSkeleton />;
  if (pathname.startsWith("/app/runs")) return <RunsSkeleton />;
  return <HomeSkeleton />;
}

/** Full-shell skeleton used while Clerk auth and workspace hydrate on initial load. */
export function AppShellSkeleton({ pathname }: { pathname: string }) {
  return (
    <div className="app-workspace flex overflow-hidden bg-[var(--canvas)]">
      <aside className="hidden h-full w-[256px] shrink-0 flex-col border-r border-[var(--line)] bg-white px-3 py-4 md:flex" aria-hidden="true">
        <div className="flex items-center gap-2.5 px-1.5 py-1.5">
          <Skeleton className="h-8 w-8 rounded-[10px]" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-24 rounded" />
            <Skeleton className="h-3 w-32 rounded" />
          </div>
          <Skeleton className="h-7 w-7 rounded-lg" />
        </div>
        <Skeleton className="mt-3 h-9 w-full rounded-xl" />
        <div className="mt-5 space-y-4">
          {[1, 5, 2].map((count, groupIdx) => (
            <div key={groupIdx} className="space-y-1.5">
              <Skeleton className="ms-2 h-2.5 w-16 rounded" />
              {Array.from({ length: count }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full rounded-xl" />
              ))}
            </div>
          ))}
        </div>
      </aside>
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          <DashboardSkeleton pathname={pathname} />
        </div>
      </main>
    </div>
  );
}

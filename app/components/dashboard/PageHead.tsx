export function PageHead({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[26px] text-[var(--ink)]">{title}</h1>
        <p className="mt-1 text-sm text-[var(--muted-ink)]">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className="rounded-[20px] border border-dashed border-[var(--line)] bg-white p-8 text-center">
      <h2 className="font-display text-xl text-[var(--ink)]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--body)]">{body}</p>
      <a href={href} className="mt-4 inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
        {cta}
      </a>
    </div>
  );
}

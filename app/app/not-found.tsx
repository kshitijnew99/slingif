import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">404</p>
        <h1 className="mt-2 font-display text-4xl text-[var(--ink)]">This page is not in the pipeline.</h1>
        <p className="mt-3 text-[var(--body)]">The link may be old. Start from the homepage or open the demo run.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
            Home
          </Link>
          <Link href="/demo" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            Demo
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}

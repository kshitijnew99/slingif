"use client";

import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PageArt } from "@/components/marketing/PageArt";

export default function ErrorPage({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">500</p>
        <h1 className="mt-2 font-display text-4xl text-[var(--ink)]">Something went wrong.</h1>
        <p className="mt-3 text-[var(--body)]">The page could not be loaded. Try again, or go back to the homepage.</p>
        <PageArt src="/brand/page-500.jpg" alt="A clay figure repairing a broken server beside a 500 sign" />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white"
          >
            Try again
          </button>
          <Link href="/" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            Home
          </Link>
          <Link href="/contact" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            Contact us
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}

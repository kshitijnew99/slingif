"use client";

import "./globals.css";

export default function GlobalError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en-IN">
      <body className="min-h-full bg-[var(--canvas,#f7f4ee)] text-[var(--ink,#171717)]">
        <title>Something went wrong · Slingif</title>
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink,#6b7280)]">500</p>
          <h1 className="mt-2 text-4xl font-semibold">Something went wrong.</h1>
          <p className="mt-3">The page could not be loaded. Try again, or go back to the homepage.</p>
          <img src="/brand/page-500.jpg" alt="A clay figure repairing a broken server beside a 500 sign" width={1024} height={576} style={{ marginTop: 24, width: "100%", height: "auto" }} />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => unstable_retry()}
              className="rounded-full bg-[var(--blue,#0b6bff)] px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
            <a href="/" className="rounded-full border border-[var(--line-cool,#d1d5db)] bg-white px-4 py-2 text-sm font-semibold">
              Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}

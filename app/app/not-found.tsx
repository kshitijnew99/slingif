import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PageArt } from "@/components/marketing/PageArt";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">404</p>
        <h1 className="mt-2 font-display text-4xl text-[var(--ink)]">This page could not be found.</h1>
        <p className="mt-3 text-[var(--body)]">The link may be old or mistyped. Go back to the homepage, open the demo, or contact us.</p>
        <PageArt src="/brand/page-404.jpg" alt="A clay 404 scene with a slingshot, binoculars, and a map" />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
            Home
          </Link>
          <Link href="/demo" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            Demo
          </Link>
          <Link href="/contact" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            Contact us
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}

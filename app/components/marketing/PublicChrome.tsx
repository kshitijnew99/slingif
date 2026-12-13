"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { brand } from "@/lib/brand";
import { BrandLockup } from "@/components/marketing/BrandLockup";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/tools", label: "Free Tools" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#playbooks", label: "Playbooks" },
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-3 rounded-full border border-[var(--line-cool)] bg-white/85 px-4 py-2 shadow-soft backdrop-blur">
        <Link href="/" className="font-display text-lg text-[var(--ink)]">
          <BrandLockup />
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-[var(--body)] md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-[var(--blue)]">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="text-sm font-semibold text-[var(--ink)]">
            Sign in
          </Link>
          <Link href="/signup" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
            Start Free →
          </Link>
        </div>
        <button
          type="button"
          className="rounded-full border border-[var(--line-cool)] p-2 md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-w-[1160px] rounded-3xl border border-[var(--line)] bg-white p-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link href="/login">Sign in</Link>
            <Link href="/signup" className="rounded-full bg-[var(--blue)] px-4 py-2 text-center font-semibold text-white">
              Start Free →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-white text-[var(--ink)]">
      <img
        src={brand.footerHills}
        alt="City hills with local shops and map pins"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <section className="relative bg-transparent">
        <div className="mx-auto grid max-w-[1160px] gap-6 px-4 pb-[120vw] pt-10 sm:grid-cols-2 sm:gap-8 sm:px-6 sm:pb-[42vw] lg:grid-cols-4 lg:pb-[16vw] lg:pt-12">
          <div>
            <div className="font-display text-xl">
              <BrandLockup />
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--body)]">
              Find local businesses that already have reviews, show the website gap, and pitch a free demo.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-ink)]">Product</div>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link href="/login" className="hover:text-[var(--blue)]">Home Hub</Link>
              <Link href="/login" className="hover:text-[var(--blue)]">Find Leads</Link>
              <Link href="/login" className="hover:text-[var(--blue)]">Audit & Rank</Link>
              <Link href="/login" className="hover:text-[var(--blue)]">Build Demo</Link>
              <Link href="/login" className="hover:text-[var(--blue)]">Outreach</Link>
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-ink)]">Resources</div>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link href="/tools" className="hover:text-[var(--blue)]">Free Tools</Link>
              <Link href="/#playbooks" className="hover:text-[var(--blue)]">Playbooks</Link>
              <Link href="/demo" className="hover:text-[var(--blue)]">Demo run</Link>
              <Link href="/privacy" className="hover:text-[var(--blue)]">Privacy</Link>
              <Link href="/terms" className="hover:text-[var(--blue)]">Terms</Link>
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-ink)]">Account</div>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link href="/signup" className="hover:text-[var(--blue)]">Get Started</Link>
              <Link href="/login" className="hover:text-[var(--blue)]">Sign In</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="relative px-4 py-4 text-center text-xs text-white/90">
        © {new Date().getFullYear()} {brand.name}. Built for freelancers selling websites to local businesses.
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex min-h-full flex-col overflow-x-hidden bg-[var(--canvas)] bg-cover bg-center"
      style={{
        backgroundImage: `linear-gradient(rgba(247,247,247,0.78), rgba(247,247,247,0.78)), url(${brand.cloudBand})`,
      }}
    >
      <PublicHeader />
      <div className="flex-1">{children}</div>
      <PublicFooter />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";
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
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent px-3 pt-3 sm:px-6">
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
          <Show when="signed-out">
            <Link href="/login" className="text-sm font-semibold text-[var(--ink)]">
              Sign in
            </Link>
            <Link href="/signup" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
              Start Free →
            </Link>
          </Show>
          <Show when="signed-in">
            <Link href="/app" className="text-sm font-semibold text-[var(--ink)]">
              Workspace
            </Link>
            <UserButton />
          </Show>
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
            <Show when="signed-out">
              <Link href="/login">Sign in</Link>
              <Link href="/signup" className="rounded-full bg-[var(--blue)] px-4 py-2 text-center font-semibold text-white">
                Start Free →
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/app">Workspace</Link>
              <UserButton />
            </Show>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="slingif-footer relative grid overflow-hidden bg-white text-[var(--ink)]">
      <img
        src={brand.footerHills}
        alt="City hills with local shops and map pins"
        width={2736}
        height={912}
        className="pointer-events-none col-start-1 row-start-1 h-[220px] w-full self-end object-cover object-bottom aspect-[2736/912] md:h-full md:min-h-full md:self-stretch"
      />
      <div className="relative z-10 col-start-1 row-start-1 flex h-full min-h-full flex-col">
      <section className="bg-transparent">
        <div className="slingif-footer-grid">
          <div>
            <div className="slingif-footer-logo">
              <BrandLockup />
            </div>
            <p className="slingif-footer-tagline">
              Find local businesses that already have reviews, show the website gap, and pitch a free demo.
            </p>
          </div>
          <div>
            <div className="slingif-footer-heading">Product</div>
            <div className="slingif-footer-links">
              <Link href="/login">Home Hub</Link>
              <Link href="/login">Find Leads</Link>
              <Link href="/login">Audit & Rank</Link>
              <Link href="/login">Build Demo</Link>
              <Link href="/login">Outreach</Link>
            </div>
          </div>
          <div>
            <div className="slingif-footer-heading">Resources</div>
            <div className="slingif-footer-links">
              <Link href="/tools">Free Tools</Link>
              <Link href="/#playbooks">Playbooks</Link>
              <Link href="/demo">Demo run</Link>
            </div>
          </div>
          <div>
            <div className="slingif-footer-heading">Company</div>
            <div className="slingif-footer-links">
              <Link href="/about">About us</Link>
              <Link href="/contact">Contact us</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms & conditions</Link>
            </div>
          </div>
          <div>
            <div className="slingif-footer-heading">Account</div>
            <div className="slingif-footer-links">
              <Link href="/signup">Get Started</Link>
              <Link href="/login">Sign In</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="slingif-footer-copy">
        © {new Date().getFullYear()} {brand.name}. Built for freelancers selling websites to local businesses.
      </div>
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[var(--canvas)]">
      <PublicHeader />
      <div className="flex-1 pt-[4.5rem]">{children}</div>
      <PublicFooter />
    </div>
  );
}

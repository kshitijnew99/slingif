"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { brand } from "@/lib/brand";
import { IntlLink } from "@/i18n/navigation";
import { BrandLockup } from "@/components/marketing/BrandLockup";
import { FooterLanguageLinks, LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";

const LINKS = [
  { href: "/#features", key: "features" },
  { href: "/tools", key: "tools" },
  { href: "/pricing", key: "pricing" },
  { href: "/#playbooks", key: "playbooks" },
] as const;

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("chrome.nav");

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-3 rounded-full border border-[var(--line-cool)] bg-white/85 px-4 py-2 shadow-soft backdrop-blur">
        <IntlLink href="/" className="shrink-0 font-display text-lg text-[var(--ink)]">
          <BrandLockup />
        </IntlLink>
        <nav className="hidden min-w-0 items-center gap-4 text-sm font-medium text-[var(--body)] lg:flex xl:gap-5" aria-label="Primary">
          {LINKS.map((l) => (
            l.href === "/pricing" ? (
              <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-[var(--blue)]">
                {t(l.key)}
              </Link>
            ) : (
              <IntlLink key={l.href} href={l.href} className="whitespace-nowrap hover:text-[var(--blue)]">
                {t(l.key)}
              </IntlLink>
            )
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <LanguageSwitcher />
          <Show when="signed-out">
            <Link href="/login" rel="nofollow" className="whitespace-nowrap text-sm font-semibold text-[var(--ink)]">
              {t("signIn")}
            </Link>
            <Link href="/signup" rel="nofollow" className="whitespace-nowrap rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
              {t("startFree")}
            </Link>
          </Show>
          <Show when="signed-in">
            <Link href="/app" className="whitespace-nowrap text-sm font-semibold text-[var(--ink)]">
              {t("workspace")}
            </Link>
            <UserButton />
          </Show>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            className="rounded-full border border-[var(--line-cool)] p-2"
            aria-expanded={open}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-w-[1160px] rounded-3xl border border-[var(--line)] bg-white p-4 lg:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            {LINKS.map((l) => (
              l.href === "/pricing" ? (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {t(l.key)}
                </Link>
              ) : (
                <IntlLink key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {t(l.key)}
                </IntlLink>
              )
            ))}
            <Show when="signed-out">
              <Link href="/login" rel="nofollow">{t("signIn")}</Link>
              <Link href="/signup" rel="nofollow" className="rounded-full bg-[var(--blue)] px-4 py-2 text-center font-semibold text-white">
                {t("startFree")}
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/app">{t("workspace")}</Link>
              <UserButton />
            </Show>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  const t = useTranslations("chrome.footer");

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
              <p className="slingif-footer-tagline">{t("tagline")}</p>
              <FooterLanguageLinks />
            </div>
            <div>
              <div className="slingif-footer-heading">{t("product")}</div>
              <div className="slingif-footer-links">
                <IntlLink href="/#features">{t("features")}</IntlLink>
                <Link href="/pricing">{t("pricing")}</Link>
                <IntlLink href="/demo">{t("demo")}</IntlLink>
                <IntlLink href="/tools/website-audit">{t("websiteAudit")}</IntlLink>
                <IntlLink href="/tools/pitch-generator">{t("pitchGenerator")}</IntlLink>
              </div>
            </div>
            <div>
              <div className="slingif-footer-heading">{t("resources")}</div>
              <div className="slingif-footer-links">
                <IntlLink href="/tools">{t("freeTools")}</IntlLink>
                <Link href="/tools/businesses-near-me-without-website">Near-me finder</Link>
                <Link href="/small-business-lead-generation">Lead generation</Link>
                <Link href="/local-business-leads">Local business leads</Link>
                <Link href="/without-website/restaurants">Restaurants</Link>
                <IntlLink href="/#playbooks">{t("playbooks")}</IntlLink>
                <IntlLink href="/demo">{t("demo")}</IntlLink>
              </div>
            </div>
            <div>
              <div className="slingif-footer-heading">{t("company")}</div>
              <div className="slingif-footer-links">
                <IntlLink href="/about">{t("aboutUs")}</IntlLink>
                <IntlLink href="/contact">{t("contactUs")}</IntlLink>
                <IntlLink href="/privacy">{t("privacyPolicy")}</IntlLink>
                <IntlLink href="/terms">{t("terms")}</IntlLink>
                <Link href="/refund-policy">Refund policy</Link>
              </div>
            </div>
            <div>
              <div className="slingif-footer-heading">{t("account")}</div>
              <div className="slingif-footer-links">
                <Link href="/signup" rel="nofollow">{t("startFree")}</Link>
                <Link href="/login" rel="nofollow">{t("signIn")}</Link>
              </div>
            </div>
          </div>
        </section>
        <div className="slingif-footer-copy">{t("copyright")}</div>
      </div>
    </footer>
  );
}

export function PublicShell({ children, bgClassName = "bg-[var(--canvas)]" }: { children: React.ReactNode; bgClassName?: string }) {
  return (
    <div className={`flex min-h-[111.2dvh] flex-col overflow-x-clip ${bgClassName}`}>
      <PublicHeader />
      <div className="flex-1 pt-[4.5rem]">{children}</div>
      <PublicFooter />
    </div>
  );
}

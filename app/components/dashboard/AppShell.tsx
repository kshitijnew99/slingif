"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ClipboardCheck,
  CreditCard,
  Hammer,
  History,
  Home,
  ListOrdered,
  LogOut,
  Menu,
  Search,
  Send,
  Settings,
  X,
} from "lucide-react";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import { PipelineProvider, usePipeline } from "./pipeline-context";
import { isSigningOutToHome, readPrefs, signOutToHome } from "@/lib/session";
import { useWorkspaceReady } from "@/components/AccountScope";
import { BrandLockup } from "@/components/marketing/BrandLockup";
import "./app-shell.css";

const NAV = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/scrape", label: "Scrape", icon: Search },
  { href: "/app/audit", label: "Audit", icon: ClipboardCheck },
  { href: "/app/rank", label: "Rank", icon: ListOrdered },
  { href: "/app/build", label: "Build", icon: Hammer },
  { href: "/app/outreach", label: "Outreach", icon: Send },
  { href: "/app/runs", label: "Runs", icon: History },
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const pipe = usePipeline();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const workspaceReady = useWorkspaceReady();
  const { user } = useUser();
  const { signOut } = useClerk();
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [allowed, setAllowed] = useState(false);
  const [billingWarning, setBillingWarning] = useState<string | null>(null);
  const prefs = typeof window !== "undefined" ? readPrefs() : null;

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      if (!isSigningOutToHome()) router.replace("/login");
      return;
    }
    if (!workspaceReady) return;
    if (!readPrefs().onboardingDone) {
      router.replace("/onboarding");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Clerk session is known after the client loads
    setAllowed(true);
  }, [isLoaded, isSignedIn, userId, router, pathname, workspaceReady]);

  useEffect(() => {
    if (!allowed || !isSignedIn) return;
    let active = true;
    void fetch("/api/billing/status", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ entitlements?: { billingWarning?: string | null } }>) : null))
      .then((data) => {
        if (active) setBillingWarning(data?.entitlements?.billingWarning ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [allowed, isSignedIn, pathname]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(true);
      }
      if (e.key === "Escape") setPalette(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const actions = useMemo(
    () => [
      ...NAV.map((n) => ({ label: n.label, run: () => router.push(n.href) })),
      { label: "Settings", run: () => router.push("/app/settings") },
      { label: "New scrape", run: () => router.push("/app/scrape") },
      { label: "Reset demo data", run: () => pipe.resetDemo() },
    ],
    [router, pipe],
  );

  if (!allowed || !pipe.hydrated) {
    return <div className="p-8 text-sm text-[var(--muted-ink)]">Loading workspace…</div>;
  }

  const name = prefs?.name || user?.fullName || user?.firstName || "Account";
  const email = user?.primaryEmailAddress?.emailAddress || prefs?.email || "No email saved";

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Workspace">
      {NAV.map((item) => {
        const active = item.href === "/app"
          ? pathname === "/app"
          : item.href === "/app/rank"
            ? pathname.startsWith("/app/rank") || pathname.startsWith("/app/leads/")
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 ${active ? "bg-[var(--pale)] text-[var(--blue)]" : "text-[var(--body)] hover:bg-[var(--cream)]"}`}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
            <span className="app-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const account = (
    <div className="mt-auto shrink-0 border-t border-[var(--line)] pt-3">
      <div className="flex items-start gap-2 px-1">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--pale)] text-[11px] font-semibold text-[var(--blue)]">
          {initials(name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] text-[var(--ink)]">{email}</span>
          <Link href="/app/settings" onClick={() => setOpen(false)} className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--blue)]">
            Settings <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </span>
        <Link href="/app/settings" onClick={() => setOpen(false)} aria-label="Settings" className="rounded-md p-1 text-[var(--muted-ink)] hover:bg-[var(--cream)]">
          <Settings className="h-4 w-4" />
        </Link>
      </div>
      <Link
        href="/app/settings/billing"
        onClick={() => setOpen(false)}
        className="mt-2.5 flex items-center gap-2 px-1 text-[13px] text-[var(--muted-ink)] hover:text-[var(--ink)]"
      >
        <CreditCard className="h-4 w-4" />
        Billing
      </Link>
      <button
        type="button"
        className="mt-2 flex items-center gap-2 px-1 text-[13px] text-[var(--muted-ink)] hover:text-[var(--ink)]"
        onClick={() => {
          void signOutToHome(signOut);
        }}
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </div>
  );

  const brand = (
    <div className="flex items-center justify-between gap-2">
      <Link href="/app" className="app-brand text-[18px] leading-none text-[var(--ink)]">
        <BrandLockup markClassName="h-6 w-6" />
      </Link>
      <button
        type="button"
        onClick={() => setPalette(true)}
        className="rounded-md bg-[var(--cream)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--muted-ink)]"
        aria-label="Open search"
      >
        Ctrl K
      </button>
    </div>
  );

  return (
    <div
      className="app-workspace flex overflow-hidden bg-[var(--canvas)]"
    >
      <aside className="hidden h-full w-[248px] shrink-0 flex-col overflow-hidden border-r border-[var(--line)] bg-white px-4 py-5 md:flex">
        {brand}
        <div className="mt-6 shrink-0">{nav}</div>
        <div className="min-h-0 flex-1" />
        {account}
      </aside>

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-white px-4 py-3 md:hidden">
          <Link href="/app" className="app-brand text-[var(--ink)]">
            <BrandLockup markClassName="h-6 w-6" />
          </Link>
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)} className="rounded-full border border-[var(--line-cool)] p-2">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
        {open && (
          <div className="flex max-h-[calc(100dvh/var(--app-zoom,1)-57px)] shrink-0 flex-col overflow-hidden border-b border-[var(--line)] bg-white px-4 py-4 md:hidden">
            {nav}
            {account}
          </div>
        )}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8">
          {billingWarning ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fcd34d] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]">
              <span>{billingWarning}</span>
              <Link href="/app/settings/billing" className="rounded-full bg-[#92400e] px-3 py-1 text-xs font-semibold text-white">
                Update payment
              </Link>
            </div>
          ) : null}
          {children}
        </main>
      </div>

      {palette && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--ink)]/30 p-4 pt-24" onClick={() => setPalette(false)}>
          <div className="w-full max-w-lg rounded-[20px] bg-white p-3 shadow-soft" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Command palette">
            <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jump to…" className="w-full rounded-xl border border-[var(--line-cool)] px-3 py-2 text-sm" />
            <div className="mt-2 max-h-72 overflow-auto">
              {actions
                .filter((a) => a.label.toLowerCase().includes(query.toLowerCase()))
                .map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--pale)]"
                    onClick={() => {
                      a.run();
                      setPalette(false);
                      setQuery("");
                    }}
                  >
                    {a.label}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <PipelineProvider>
      <ShellInner>{children}</ShellInner>
    </PipelineProvider>
  );
}

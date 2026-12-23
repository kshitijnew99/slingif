"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import { PipelineProvider, usePipeline } from "./pipeline-context";
import { isSigningOutToHome, readPrefs, signOutToHome } from "@/lib/session";
import { useWorkspaceReady } from "@/components/AccountScope";
import { BrandLockup } from "@/components/marketing/BrandLockup";
import { AppShellSkeleton } from "./skeletons";
import { SettingsModal, type SettingsTab } from "./SettingsModal";
import {
  ALL_WORKSPACE_NAV,
  RESOURCE_LINKS,
  SIDEBAR_COLLAPSED_KEY,
  Sidebar,
} from "./Sidebar";
import "./app-shell.css";

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const pipe = usePipeline();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const workspaceReady = useWorkspaceReady();
  const { user } = useUser();
  const { signOut } = useClerk();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [allowed, setAllowed] = useState(false);
  const [billingWarning, setBillingWarning] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>("general");
  const [mountedNow] = useState(() => new Date().getTime());
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const prefs = typeof window !== "undefined" ? readPrefs() : null;

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        if (localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1") {
          setCollapsed(true);
        }
      } catch {
        // Ignore storage read errors in restricted browsing modes.
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const openSettingsModal = useCallback((tab: SettingsTab = "general") => {
    lastFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(false);
    setSettingsTab(tab);
    setSettingsOpen(true);
  }, []);

  const closeSettingsModal = useCallback(() => {
    setSettingsOpen(false);
    lastFocusRef.current?.focus();
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage write errors in restricted browsing modes.
      }
      return next;
    });
  }, []);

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
    function openPalette() {
      lastFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPalette(true);
    }
    function closePalette() {
      setPalette(false);
      setQuery("");
      lastFocusRef.current?.focus();
    }
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (palette) closePalette();
        else openPalette();
      }
      if (e.key === "Escape") {
        if (palette) closePalette();
        if (open) setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [palette, open]);

  const actions = useMemo(
    () => [
      ...ALL_WORKSPACE_NAV.map((n) => ({ label: n.label, group: "Navigate", run: () => router.push(n.href) })),
      { label: "Settings", group: "Account", run: () => { setSettingsTab("general"); setSettingsOpen(true); } },
      { label: "Billing & subscription", group: "Account", run: () => { setSettingsTab("billing"); setSettingsOpen(true); } },
      { label: "Help Center", group: "Account", run: () => { setSettingsTab("help"); setSettingsOpen(true); } },
      ...RESOURCE_LINKS.map((r) => ({ label: r.label, group: "Resources", run: () => router.push(r.href) })),
      { label: "Start new scrape", group: "Actions", run: () => router.push("/app/scrape") },
      { label: "Toggle sidebar", group: "Actions", run: () => toggleCollapsed() },
      { label: "Reset demo data", group: "Actions", run: () => pipe.resetDemo() },
    ],
    [router, pipe, toggleCollapsed],
  );

  const filteredActions = useMemo(
    () => actions.filter((a) => a.label.toLowerCase().includes(query.trim().toLowerCase())),
    [actions, query],
  );

  const followUpsDue = useMemo(() => {
    return Object.values(pipe.meta).filter((m) => {
      if (m.status !== "Contacted" || !m.contactedAt) return false;
      const contactedMs = new Date(m.contactedAt).getTime();
      return Number.isFinite(contactedMs) && mountedNow - contactedMs >= THREE_DAYS_MS;
    }).length;
  }, [pipe.meta, mountedNow]);

  const auditedCount = Object.keys(pipe.audits).length;
  const runsCount = pipe.runs.length;

  const stepDone: Record<string, boolean> = {
    "/app/scrape": pipe.leads.length > 0,
    "/app/audit": auditedCount > 0,
    "/app/rank": Boolean(pipe.selectedId),
    "/app/build": Object.values(pipe.meta).some((m) => m.demoBuilt || m.demoUrl),
    "/app/outreach": Object.values(pipe.meta).some((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won"),
  };

  if (!allowed || !pipe.hydrated) {
    return <AppShellSkeleton pathname={pathname} />;
  }

  const name = prefs?.name || user?.fullName || user?.firstName || "Account";
  const email = user?.primaryEmailAddress?.emailAddress || prefs?.email || "No email saved";
  const avatarUrl = user?.imageUrl || null;

  const openPaletteFromTrigger = () => {
    lastFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(false);
    setPalette(true);
  };

  const handleSignOut = () => {
    void signOutToHome(signOut);
  };

  return (
    <div className="app-workspace flex overflow-hidden bg-[var(--canvas)]">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Sidebar
        pathname={pathname}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
        onOpenPalette={openPaletteFromTrigger}
        name={name}
        email={email}
        avatarUrl={avatarUrl}
        onSignOut={handleSignOut}
        onOpenSettings={openSettingsModal}
        followUpsDue={followUpsDue}
        auditedCount={auditedCount}
        runsCount={runsCount}
        stepDone={stepDone}
      />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-white px-4 py-3 md:hidden">
          <Link href="/app" className="app-brand text-[var(--ink)]">
            <BrandLockup markClassName="h-6 w-6" />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open command palette"
              onClick={openPaletteFromTrigger}
              className="dash-btn rounded-full border border-[var(--line-cool)] p-2 text-[var(--body)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="dash-btn rounded-full border border-[var(--line-cool)] p-2 text-[var(--body)]"
            >
              {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="flex max-h-[calc(100dvh/var(--app-zoom,1)-57px)] shrink-0 flex-col overflow-y-auto overscroll-contain border-b border-[var(--line)] bg-white px-4 py-4 md:hidden">
            <Sidebar
              pathname={pathname}
              mobile
              onNavigate={() => setOpen(false)}
              onOpenPalette={openPaletteFromTrigger}
              name={name}
              email={email}
              avatarUrl={avatarUrl}
              onSignOut={handleSignOut}
              onOpenSettings={openSettingsModal}
              followUpsDue={followUpsDue}
              auditedCount={auditedCount}
              runsCount={runsCount}
              stepDone={stepDone}
            />
          </div>
        )}
        <main
          id="workspace-main"
          tabIndex={-1}
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain scroll-pt-4 p-4 md:p-8"
        >
          <div className="mx-auto max-w-[1280px]">
            {billingWarning ? (
              <div
                role="alert"
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#fcd34d] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]"
              >
                <span className="flex items-center gap-2 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {billingWarning}
                </span>
                <Link
                  href="/app/settings/billing"
                  className="dash-btn rounded-full bg-[#92400e] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  Update payment
                </Link>
              </div>
            ) : null}
            <div key={pathname} className="dash-enter">
              {children}
            </div>
          </div>
        </main>
      </div>

      {palette && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--ink)]/30 p-4 pt-24 backdrop-blur-[2px]"
          onClick={() => {
            setPalette(false);
            setQuery("");
            lastFocusRef.current?.focus();
          }}
        >
          <div
            className="w-full max-w-lg rounded-[20px] border border-[var(--line)] bg-white p-3 shadow-[0_24px_60px_rgba(10,46,92,0.18)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3 h-4 w-4 text-[var(--muted-ink)]" aria-hidden="true" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a page or action…"
                aria-label="Search pages and actions"
                className="dash-input ps-9 pe-9"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="dash-btn absolute end-2 rounded-lg p-1 text-[var(--muted-ink)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <div className="mt-2 max-h-72 overflow-y-auto overscroll-contain" role="listbox" aria-label="Workspace actions">
              {filteredActions.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-[var(--muted-ink)]">
                  No matches for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                filteredActions.map((a) => (
                  <button
                    key={`${a.group}:${a.label}`}
                    type="button"
                    role="option"
                    aria-selected="false"
                    className="dash-btn flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-start text-sm text-[var(--ink)] hover:bg-[var(--pale)] hover:text-[var(--blue)]"
                    onClick={() => {
                      a.run();
                      setPalette(false);
                      setQuery("");
                    }}
                  >
                    <span className="font-medium">{a.label}</span>
                    <span className="flex items-center gap-1 text-xs text-[var(--muted-ink)]">
                      {a.group}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        onClose={closeSettingsModal}
        onSignOut={handleSignOut}
        name={name}
        email={email}
        avatarUrl={avatarUrl}
      />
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

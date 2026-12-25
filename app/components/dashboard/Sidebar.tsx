"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronsUpDown,
  ClipboardCheck,
  CreditCard,
  Hammer,
  HelpCircle,
  History,
  Home,
  ListOrdered,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Search,
  Send,
  Settings,
  Sparkles,
  Tag,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { BrandLockup } from "@/components/marketing/BrandLockup";
import { usePipeline } from "./pipeline-context";
import type { SettingsTab } from "./SettingsModal";

export const SIDEBAR_COLLAPSED_KEY = "slingif.sidebarCollapsed";
export const UPDATES_DISMISSED_KEY = "slingif.updatesDismissed.buildV2";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "new" | "due" | "audited" | "leads" | "runs";
};

export const OVERVIEW_NAV: NavItem[] = [
  { href: "/app", label: "Home", icon: Home },
];

export const PIPELINE_NAV: NavItem[] = [
  { href: "/app/scrape", label: "Scrape", icon: Search },
  { href: "/app/audit", label: "Audit", icon: ClipboardCheck },
  { href: "/app/rank", label: "Rank", icon: ListOrdered, badge: "audited" },
  { href: "/app/build", label: "Build", icon: Hammer, badge: "new" },
  { href: "/app/outreach", label: "Outreach", icon: Send, badge: "due" },
];

export const WORKSPACE_NAV: NavItem[] = [
  { href: "/app/leads", label: "Leads", icon: Users, badge: "leads" },
  { href: "/app/runs", label: "Runs", icon: History, badge: "runs" },
];

export const ALL_WORKSPACE_NAV: NavItem[] = [
  ...OVERVIEW_NAV,
  ...PIPELINE_NAV,
  ...WORKSPACE_NAV,
];

export const RESOURCE_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/tools", label: "Free tools", icon: Wrench },
  { href: "/playbooks/how-to-find-businesses-without-websites", label: "Playbooks", icon: BookOpen },
  { href: "/demo", label: "Live demo", icon: PlayCircle },
  { href: "/pricing", label: "Pricing", icon: Tag },
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function isRouteActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  if (href === "/app/settings") return pathname === "/app/settings";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type SidebarProps = {
  pathname: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobile?: boolean;
  onNavigate?: () => void;
  onOpenPalette: () => void;
  name: string;
  email: string;
  avatarUrl?: string | null;
  onSignOut: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  followUpsDue: number;
  auditedCount: number;
  runsCount: number;
  stepDone: Record<string, boolean>;
};

export function Sidebar({
  pathname,
  collapsed = false,
  onToggleCollapse,
  mobile = false,
  onNavigate,
  onOpenPalette,
  name,
  email,
  avatarUrl,
  onSignOut,
  onOpenSettings,
  followUpsDue,
  auditedCount,
  runsCount,
  stepDone,
}: SidebarProps) {
  const { allLeads } = usePipeline();
  const savedLeadsCount = allLeads.length;
  const isCollapsed = !mobile && collapsed;
  const menuId = useId();
  const resourcesId = useId();
  const profileWrapRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [updateDismissed, setUpdateDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return localStorage.getItem(UPDATES_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(e: PointerEvent) {
      if (!profileWrapRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setMenuOpen(false);
        profileBtnRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function dismissUpdate() {
    setUpdateDismissed(true);
    try {
      localStorage.setItem(UPDATES_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage write errors in restricted browsing modes.
    }
  }

  function handleResourcesClick() {
    if (isCollapsed) {
      setResourcesOpen(true);
      onToggleCollapse?.();
      return;
    }
    setResourcesOpen((v) => !v);
  }

  function closeMenuAndNavigate() {
    setMenuOpen(false);
    onNavigate?.();
  }

  const showAvatarImg = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;

  const avatar = showAvatarImg ? (
    // eslint-disable-next-line @next/next/no-img-element -- external Clerk avatar URL; no Next image optimizer configured
    <img
      src={avatarUrl!}
      alt=""
      width={32}
      height={32}
      onError={() => setFailedAvatarUrl(avatarUrl ?? null)}
      className="h-8 w-8 shrink-0 rounded-[10px] object-cover ring-1 ring-[var(--line)]"
    />
  ) : (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--pale)] text-[11px] font-bold text-[var(--blue)] ring-1 ring-[var(--line-cool)]/60">
      {initials(name)}
    </span>
  );

  function renderNavBadge(item: NavItem) {
    if (item.badge === "new") {
      return (
        <span className="sb-hide-collapsed shrink-0 rounded-full bg-[var(--pale)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.04em] text-[var(--blue)] ring-1 ring-inset ring-[var(--line-cool)]">
          New
        </span>
      );
    }
    if (item.badge === "due" && followUpsDue > 0) {
      return (
        <span
          className="sb-hide-collapsed inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--warn-bg)] px-1.5 text-[11px] font-bold tabular-nums text-[var(--warn-fg)] ring-1 ring-inset ring-[#fcd34d]"
          aria-label={`${followUpsDue} follow-ups due`}
        >
          {followUpsDue > 99 ? "99+" : followUpsDue}
        </span>
      );
    }
    if (item.badge === "audited" && auditedCount > 0) {
      return (
        <span
          className="sb-hide-collapsed inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--cream)] px-1.5 text-[11px] font-semibold tabular-nums text-[var(--muted-ink)]"
          aria-label={`${auditedCount} audited leads`}
        >
          {auditedCount}
        </span>
      );
    }
    if (item.badge === "leads" && savedLeadsCount > 0) {
      return (
        <span
          className="sb-hide-collapsed inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--cream)] px-1.5 text-[11px] font-semibold tabular-nums text-[var(--muted-ink)]"
          aria-label={`${savedLeadsCount} saved leads`}
        >
          {savedLeadsCount > 999 ? "999+" : savedLeadsCount}
        </span>
      );
    }
    if (item.badge === "runs" && runsCount > 0) {
      return (
        <span
          className="sb-hide-collapsed inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--cream)] px-1.5 text-[11px] font-semibold tabular-nums text-[var(--muted-ink)]"
          aria-label={`${runsCount} saved runs`}
        >
          {runsCount}
        </span>
      );
    }
    if (stepDone[item.href]) {
      return (
        <span
          className="sb-hide-collapsed h-2 w-2 shrink-0 rounded-full bg-[var(--success-fg)]/80"
          title={`${item.label} has progress`}
          aria-label={`${item.label} complete`}
        />
      );
    }
    return null;
  }

  function renderNavItem(item: NavItem) {
    const active = isRouteActive(pathname, item.href);
    const Icon = item.icon;
    const hasDueDot = isCollapsed && item.badge === "due" && followUpsDue > 0;
    const tooltipLabel =
      item.badge === "due" && followUpsDue > 0
        ? `${item.label} (${followUpsDue} due)`
        : item.badge === "new"
          ? `${item.label} · New`
          : item.label;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={isCollapsed ? tooltipLabel : undefined}
        className={`dash-btn relative flex items-center rounded-xl py-2 text-start ${
          isCollapsed ? "h-10 w-10 justify-center self-center px-0" : "gap-2.5 px-2.5"
        } ${
          active
            ? "bg-[var(--pale)] text-[var(--blue)] shadow-[inset_0_0_0_1px_var(--line-cool)]"
            : "text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
        }`}
      >
        <Icon
          className="h-[18px] w-[18px] shrink-0"
          strokeWidth={active ? 2.15 : 1.75}
          aria-hidden="true"
        />
        {!isCollapsed && (
          <span className="app-nav-label min-w-0 flex-1 truncate">{item.label}</span>
        )}
        {!isCollapsed && renderNavBadge(item)}
        {hasDueDot && (
          <span
            className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--warn-fg)] ring-2 ring-white"
            aria-hidden="true"
          />
        )}
        {isCollapsed && (
          <span className="sb-tooltip" role="tooltip">
            {tooltipLabel}
          </span>
        )}
      </Link>
    );
  }

  function renderGroupLabel(label: string) {
    if (isCollapsed) {
      return <div className="mx-auto my-2 h-px w-6 bg-[var(--line)]" aria-hidden="true" />;
    }
    return (
      <p className="sb-hide-collapsed mb-1 px-2.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--muted-ink)]">
        {label}
      </p>
    );
  }

  const content = (
    <div className="flex h-full flex-col">
      {/* Top: Profile Management + Collapse Toggle */}
      <div
        ref={profileWrapRef}
        className={`relative shrink-0 ${isCollapsed ? "flex flex-col items-center gap-2" : "flex items-center gap-1.5"}`}
      >
        <button
          ref={profileBtnRef}
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={isCollapsed ? `${name} account menu` : undefined}
          className={`dash-btn relative flex min-w-0 items-center rounded-xl border border-transparent text-start transition-colors hover:border-[var(--line)] hover:bg-[var(--canvas)] ${
            menuOpen ? "border-[var(--line-cool)] bg-[var(--canvas)]" : ""
          } ${isCollapsed ? "h-10 w-10 justify-center p-0" : "flex-1 gap-2.5 px-1.5 py-1.5"}`}
        >
          {avatar}
          {!isCollapsed && (
            <>
              <span className="sb-hide-collapsed min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold leading-tight text-[var(--ink)]">
                  {name}
                </span>
                <span className="block truncate text-[11.5px] leading-tight text-[var(--muted-ink)]" title={email}>
                  {email}
                </span>
              </span>
              <ChevronsUpDown
                className="sb-hide-collapsed h-4 w-4 shrink-0 text-[var(--muted-ink)]"
                aria-hidden="true"
              />
            </>
          )}
          {isCollapsed && !menuOpen && (
            <span className="sb-tooltip" role="tooltip">
              {name}
            </span>
          )}
        </button>

        {!mobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            className="dash-btn relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[var(--muted-ink)] hover:border-[var(--line)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
            {isCollapsed && (
              <span className="sb-tooltip" role="tooltip">
                Expand sidebar
              </span>
            )}
          </button>
        )}

        {/* Origin-aware Profile Dropdown Popover */}
        <div
          id={menuId}
          role="menu"
          aria-label="Account menu"
          data-open={menuOpen ? "true" : "false"}
          aria-hidden={!menuOpen}
          inert={!menuOpen}
          className="sb-popover absolute start-0 top-full z-50 mt-2 w-[236px] rounded-2xl border border-[var(--line)] bg-white p-1.5 shadow-[0_16px_44px_rgba(10,46,92,0.14),0_2px_8px_rgba(10,46,92,0.06)]"
        >
          <div className="flex items-center justify-between px-2.5 pb-2 pt-1.5">
            <span className="app-brand text-[14px] leading-none text-[var(--ink)]">
              <BrandLockup markClassName="h-5 w-5" />
            </span>
            <span className="rounded-full bg-[var(--canvas)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted-ink)] ring-1 ring-inset ring-[var(--line)]">
              Workspace
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl bg-[var(--canvas)] px-2.5 py-2">
            {avatar}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[var(--ink)]">{name}</p>
              <p className="truncate text-[11.5px] text-[var(--muted-ink)]" title={email}>
                {email}
              </p>
            </div>
          </div>
          <div className="my-1.5 h-px bg-[var(--line)]" />
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onNavigate?.();
                onOpenSettings("general");
              }}
              className="dash-btn flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-[13px] font-medium text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
            >
              <Settings className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" aria-hidden="true" />
              Settings
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onNavigate?.();
                onOpenSettings("billing");
              }}
              className="dash-btn flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-[13px] font-medium text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
            >
              <CreditCard className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" aria-hidden="true" />
              Billing &amp; subscription
            </button>
            <Link
              href="/pricing"
              role="menuitem"
              onClick={closeMenuAndNavigate}
              className="dash-btn flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
            >
              <Tag className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" aria-hidden="true" />
              Public pricing
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onNavigate?.();
                onOpenSettings("help");
              }}
              className="dash-btn flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-[13px] font-medium text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
            >
              <HelpCircle className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" aria-hidden="true" />
              Help Center
            </button>
          </div>
          <div className="my-1.5 h-px bg-[var(--line)]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onSignOut();
            }}
            className="dash-btn flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-[13px] font-medium text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
          >
            <LogOut className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      {/* Utility: Search / Command Palette Trigger */}
      <div className={`mt-3 shrink-0 ${isCollapsed ? "flex justify-center" : ""}`}>
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          className={`dash-btn relative flex items-center rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-[var(--muted-ink)] hover:border-[var(--line-cool)] hover:bg-white hover:text-[var(--ink)] ${
            isCollapsed ? "h-10 w-10 justify-center p-0" : "w-full gap-2 px-2.5 py-2 text-[13px]"
          }`}
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && (
            <>
              <span className="sb-hide-collapsed min-w-0 flex-1 text-start">Search…</span>
              <kbd className="sb-hide-collapsed shrink-0 rounded-md border border-[var(--line)] bg-white px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-[var(--muted-ink)]">
                Ctrl K
              </kbd>
            </>
          )}
          {isCollapsed && (
            <span className="sb-tooltip" role="tooltip">
              Search (Ctrl K)
            </span>
          )}
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Workspace"
        className={`mt-4 flex min-h-0 flex-1 flex-col gap-3.5 ${
          isCollapsed ? "overflow-visible" : "overflow-y-auto overflow-x-hidden overscroll-contain pe-0.5"
        }`}
      >
        <div className="flex flex-col gap-0.5">
          {renderGroupLabel("Overview")}
          {OVERVIEW_NAV.map(renderNavItem)}
        </div>

        <div className="flex flex-col gap-0.5">
          {renderGroupLabel("Pipeline")}
          {PIPELINE_NAV.map(renderNavItem)}
        </div>

        <div className="flex flex-col gap-0.5">
          {renderGroupLabel("Workspace")}
          {WORKSPACE_NAV.map(renderNavItem)}

          {/* Expandable Resources nested dropdown */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={handleResourcesClick}
              aria-expanded={!isCollapsed && resourcesOpen}
              aria-controls={resourcesId}
              aria-label={isCollapsed ? "Resources" : undefined}
              className={`dash-btn relative flex items-center rounded-xl py-2 text-start text-[var(--body)] hover:bg-[var(--cream)] hover:text-[var(--ink)] ${
                isCollapsed ? "h-10 w-10 justify-center self-center px-0" : "gap-2.5 px-2.5"
              }`}
            >
              <BookOpen className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {!isCollapsed && (
                <>
                  <span className="app-nav-label sb-hide-collapsed min-w-0 flex-1 truncate">
                    Resources
                  </span>
                  <span
                    data-open={resourcesOpen ? "true" : "false"}
                    className="sb-acc-chevron sb-hide-collapsed shrink-0 text-[var(--muted-ink)]"
                    aria-hidden="true"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </>
              )}
              {isCollapsed && (
                <span className="sb-tooltip" role="tooltip">
                  Resources
                </span>
              )}
            </button>

            <div
              id={resourcesId}
              data-open={!isCollapsed && resourcesOpen ? "true" : "false"}
              aria-hidden={isCollapsed || !resourcesOpen}
              inert={isCollapsed || !resourcesOpen}
              className="sb-acc-panel"
            >
              <div className="sb-acc-inner">
                <div className="ms-3.5 mt-1 flex flex-col gap-0.5 border-s border-[var(--line)] ps-2.5">
                  {RESOURCE_LINKS.map((item) => {
                    const active = isRouteActive(pathname, item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`dash-btn flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium ${
                          active
                            ? "bg-[var(--pale)] text-[var(--blue)]"
                            : "text-[var(--muted-ink)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* In-sidebar Updates Card (Dub/Linear style) */}
      {!isCollapsed && !updateDismissed && (
        <div className="sb-hide-collapsed mt-3 shrink-0 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-3 transition-colors hover:border-[var(--line-cool)]">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--blue)]">
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              What&apos;s new
            </span>
            <button
              type="button"
              onClick={dismissUpdate}
              aria-label="Dismiss update"
              className="dash-btn -me-1 -mt-1 rounded-md p-1 text-[var(--muted-ink)] hover:bg-white hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1.5 text-[13px] font-semibold leading-snug text-[var(--ink)]">
            Build v2 &amp; Billing
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted-ink)]">
            70 design styles, 8 layout archetypes, and Dodo subscription billing are live.
          </p>
          <Link
            href="/app/build"
            onClick={onNavigate}
            className="dash-btn mt-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--blue)] hover:underline"
          >
            Try Build v2
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );

  if (mobile) {
    return content;
  }

  return (
    <aside
      data-collapsed={isCollapsed ? "true" : "false"}
      aria-label="Sidebar navigation"
      className="sb-aside hidden h-full shrink-0 flex-col border-r border-[var(--line)] bg-white px-3 py-4 md:flex"
    >
      {content}
    </aside>
  );
}

"use client";

import {
  Armchair,
  BarChart3,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  Gift,
  Globe,
  LayoutDashboard,
  Megaphone,
  MonitorSmartphone,
  Palette,
  Percent,
  QrCode,
  Receipt,
  Settings,
  SquareStack,
  Star,
  TicketPercent,
  Shield,
  TrendingUp,
  Users,
  UserCog,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useSyncExternalStore, type ComponentType } from "react";

import { openPlanUpgrade } from "@/components/billing/plan-upgrade-dialog";
import { PageWarmer } from "@/components/navigation/page-warmer";
import type { BusinessRole } from "@/lib/businesses/access";
import { businessIdFromPath } from "@/lib/businesses/ids";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { TeamFeature } from "@/lib/team/features";

import { useSidebarCollapse } from "./sidebar-collapse";
import { useSyncedPathname } from "./use-synced-pathname";

export type SidebarBusiness = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  canManage: boolean;
  role: BusinessRole;
  /** Features the current user may view. Null = unrestricted (owner/manager defaults). */
  viewFeatures: TeamFeature[] | null;
  /** Features included in the account plan. */
  planFeatures: TeamFeature[];
  suspended: boolean;
};

type DashboardSidebarProps = {
  locale: Locale;
  copy: DashboardCopy;
  brand: string;
  logoUrl: string | null;
  pathname: string;
  businesses: SidebarBusiness[];
};

type Icon = ComponentType<{ className?: string }>;

type NavLink = {
  href: string;
  label: string;
  icon: Icon;
  active: boolean;
  show: boolean;
  locked: boolean;
};

const desktopQuery = "(min-width: 1024px)";

function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  );
}

export function DashboardSidebar({ locale, copy, brand, logoUrl, pathname: serverPathname, businesses }: DashboardSidebarProps) {
  const pathname = useSyncedPathname(serverPathname);
  const { collapsed: storedCollapsed, toggle } = useSidebarCollapse();
  // The collapsed (icon-only) rail only exists on desktop; the mobile drawer is always full width.
  const isDesktop = useIsDesktop();
  const collapsed = storedCollapsed && isDesktop;
  const currentId = businessIdFromPath(pathname);
  const matched = businesses.find((item) => item.id.toLowerCase() === currentId) ?? null;
  const business = matched && !matched.suspended ? matched : null;
  const base = business ? `/${locale}/dashboard/businesses/${business.id}` : `/${locale}/dashboard`;

  const items = useMemo(() => {
    const allowed = business?.viewFeatures ? new Set(business.viewFeatures) : null;
    const onPlan = business ? new Set(business.planFeatures) : null;
    const staffCan = (feature: TeamFeature, fallback: boolean) => {
      if (!business) return fallback;
      if (business.canManage && allowed === null) return fallback;
      if (allowed) return allowed.has(feature);
      return fallback;
    };
    const planAllows = (feature: TeamFeature) => !onPlan || onPlan.has(feature);

    const link = (
      href: string,
      label: string,
      icon: Icon,
      active: boolean,
      show: boolean,
      feature?: TeamFeature,
    ): NavLink => ({
      href,
      label,
      icon,
      active,
      show,
      locked: Boolean(show && feature && !planAllows(feature)),
    });

    const canSeeDashboard = staffCan("dashboard", true);
    const isStaffNav = Boolean(business && !business.canManage && allowed);
    const homeLabel = canSeeDashboard ? copy.nav.dashboard : copy.nav.home;
    const accountHome = `/${locale}/dashboard`;
    // Outside a business (list / billing): Dashboard returns to the businesses hub.
    const showAccountDashboard = !business;

    return [
      link(
        showAccountDashboard ? accountHome : base,
        homeLabel,
        LayoutDashboard,
        pathname === accountHome || (!showAccountDashboard && pathname === base),
        showAccountDashboard || (Boolean(business) && (canSeeDashboard || isStaffNav)),
      ),
      link(
        `${base}/menu`,
        copy.nav.menu,
        UtensilsCrossed,
        Boolean(business)
          && pathname.startsWith(`${base}/menu`)
          && !pathname.includes("/appearance")
          && !pathname.includes("/qr"),
        staffCan("menu", Boolean(business)),
        "menu",
      ),
      link(
        `${base}/menu/appearance`,
        copy.nav.design,
        Palette,
        Boolean(business) && pathname.includes("/menu/appearance"),
        staffCan("design", Boolean(business)),
        "design",
      ),
      link(
        `${base}/menu/qr`,
        copy.nav.qr,
        QrCode,
        Boolean(business) && pathname.includes("/menu/qr"),
        staffCan("qr", Boolean(business)),
        "qr",
      ),
      link(
        `${base}/orders`,
        copy.nav.orders,
        ClipboardList,
        Boolean(business) && pathname.startsWith(`${base}/orders`) && !pathname.includes("/pos"),
        staffCan("orders", Boolean(business)),
        "orders",
      ),
      link(
        `${base}/pos`,
        copy.nav.pos,
        MonitorSmartphone,
        Boolean(business) && pathname.startsWith(`${base}/pos`),
        staffCan("pos", Boolean(business)),
        "pos",
      ),
      link(
        `${base}/tables`,
        copy.nav.tables,
        SquareStack,
        Boolean(business) && pathname.startsWith(`${base}/tables`),
        staffCan("tables", Boolean(business)),
        "tables",
      ),
      link(
        `${base}/reservations`,
        copy.nav.reservations,
        Armchair,
        Boolean(business) && pathname.startsWith(`${base}/reservations`),
        staffCan("reservations", Boolean(business)),
        "reservations",
      ),
      link(
        `${base}/customers`,
        copy.nav.customers,
        Users,
        Boolean(business) && pathname.startsWith(`${base}/customers`),
        staffCan("customers", Boolean(business)),
        "customers",
      ),
      link(
        `${base}/ads`,
        copy.nav.ads,
        Megaphone,
        Boolean(business) && pathname.startsWith(`${base}/ads`),
        staffCan("ads", Boolean(business?.canManage)),
        "ads",
      ),
      link(
        `${base}/reviews`,
        copy.nav.reviews,
        Star,
        Boolean(business) && pathname.startsWith(`${base}/reviews`),
        staffCan("reviews", Boolean(business)),
        "reviews",
      ),
      link(
        `${base}/coupons`,
        copy.nav.coupons,
        TicketPercent,
        Boolean(business) && pathname.startsWith(`${base}/coupons`),
        staffCan("coupons", Boolean(business)),
        "coupons",
      ),
      link(
        `${base}/loyalty`,
        copy.nav.loyalty,
        Gift,
        Boolean(business) && pathname.startsWith(`${base}/loyalty`),
        staffCan("loyalty", Boolean(business?.canManage)),
        "loyalty",
      ),
      link(
        `${base}/tax`,
        copy.nav.tax,
        Percent,
        Boolean(business) && pathname.startsWith(`${base}/tax`),
        staffCan("tax", Boolean(business?.canManage)),
        "tax",
      ),
      link(
        `${base}/hr`,
        copy.nav.hr,
        UserCog,
        Boolean(business) && pathname.startsWith(`${base}/hr`),
        staffCan("hr", Boolean(business?.canManage)),
        "hr",
      ),
      link(
        `${base}/expenses`,
        copy.nav.expenses,
        Receipt,
        Boolean(business) && pathname.startsWith(`${base}/expenses`),
        staffCan("expenses", Boolean(business?.canManage)),
        "expenses",
      ),
      link(
        `${base}/profit`,
        copy.nav.profit,
        TrendingUp,
        Boolean(business) && pathname.startsWith(`${base}/profit`),
        staffCan("profit", Boolean(business?.canManage)),
        "profit",
      ),
      link(
        `${base}/team`,
        copy.nav.team,
        Shield,
        Boolean(business) && pathname.startsWith(`${base}/team`),
        staffCan("team", Boolean(business?.canManage)),
        "team",
      ),
      link(
        `${base}/analytics`,
        copy.nav.analytics,
        BarChart3,
        Boolean(business) && pathname.startsWith(`${base}/analytics`),
        staffCan("analytics", Boolean(business)),
        "analytics",
      ),
      link(
        `${base}/domain`,
        copy.nav.domain,
        Globe,
        Boolean(business) && pathname.startsWith(`${base}/domain`),
        staffCan("domain", Boolean(business?.canManage)),
        "domain",
      ),
      link(
        `/${locale}/dashboard/billing`,
        copy.nav.billing,
        CreditCard,
        pathname.startsWith(`/${locale}/dashboard/billing`),
        !business && businesses.some((item) => item.role === "owner"),
      ),
    ].filter((item) => item.show);
  }, [base, business, businesses, copy.nav, locale, pathname]);

  // Settings is shown as an icon-only button on the business card (not in the nav list).
  const settingsLink = useMemo(() => {
    if (!business) return null;
    const allowed = business.viewFeatures ? new Set(business.viewFeatures) : null;
    const show = business.planFeatures.includes("settings") && (allowed ? allowed.has("settings") : business.canManage);
    if (!show) return null;
    return {
      href: `${base}/settings`,
      label: copy.nav.settings,
      active: pathname.startsWith(`${base}/settings`) || pathname.startsWith(`${base}/delete`),
    };
  }, [base, business, copy.nav.settings, pathname]);

  // Opening the domain page runs a sync on the server, so it is only loaded on hover or click.
  const warmHrefs = [...items.filter((item) => !item.locked).map((item) => item.href), ...(settingsLink ? [settingsLink.href] : [])].filter(
    (href) => href !== `${base}/domain`,
  );

  return (
    <aside
      className={`flex h-full min-h-0 flex-col overflow-hidden border-e border-line bg-sidebar py-4 transition-[width,padding] duration-200 ${
        collapsed ? "px-2 lg:w-[4.5rem]" : "px-3 lg:w-[260px]"
      }`}
    >
      <PageWarmer hrefs={warmHrefs} />
      <div className={`flex shrink-0 items-center gap-2 px-1 ${collapsed ? "flex-col" : "justify-between"}`}>
        <Link
          href={`/${locale}/dashboard`}
          className={`flex min-w-0 items-center gap-2 py-1 ${collapsed ? "justify-center" : "px-1"}`}
          title={brand}
        >
          {logoUrl ? (
            // The platform logo comes from the homepage editor and is already public.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" className="size-9 shrink-0 rounded-xl object-contain" />
          ) : (
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-sm font-semibold text-white">
              {brand.trim().slice(0, 1).toUpperCase() || "M"}
            </span>
          )}
          {!collapsed ? (
            <span className="truncate text-lg font-semibold tracking-tight">{brand}</span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? copy.expandSidebar : copy.collapseSidebar}
          title={collapsed ? copy.expandSidebar : copy.collapseSidebar}
          className="hidden size-9 shrink-0 place-items-center rounded-xl border border-line bg-surface text-muted transition hover:bg-surface-muted hover:text-foreground lg:grid"
        >
          <ChevronLeft
            className={`size-4 transition-transform duration-200 rtl:-scale-x-100 ${
              collapsed ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      <nav className="scrollbar-sidebar mt-6 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain pe-0.5">
        {items.map((item) => (
          <NavItemLink key={item.href} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {business ? (
        <div
          className={`mt-4 shrink-0 rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] ${
            collapsed ? "p-2" : "p-3"
          }`}
        >
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
            {business.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logoUrl}
                alt=""
                title={business.name}
                className={`rounded-xl object-cover ${collapsed ? "size-9" : "size-10"}`}
              />
            ) : (
              <span
                title={business.name}
                className={`grid place-items-center rounded-xl bg-brand/15 font-semibold text-brand ${
                  collapsed ? "size-9 text-xs" : "size-10 text-sm"
                }`}
              >
                {business.name.slice(0, 1)}
              </span>
            )}
            {!collapsed ? (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{business.name}</p>
                <p className="truncate text-xs text-muted">menu/{business.slug}</p>
              </div>
            ) : null}
            {!collapsed && settingsLink ? <SettingsIconLink item={settingsLink} /> : null}
          </div>
          {collapsed && settingsLink ? (
            <div className="mt-2 flex justify-center">
              <SettingsIconLink item={settingsLink} />
            </div>
          ) : null}
          {!collapsed ? (
            <Link
              href={`/menu/${business.slug}`}
              className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand text-sm font-medium text-white transition hover:bg-brand-hover"
            >
              {copy.menuButton}
            </Link>
          ) : (
            <Link
              href={`/menu/${business.slug}`}
              title={copy.menuButton}
              aria-label={copy.menuButton}
              className="mt-2 grid size-9 place-items-center rounded-xl bg-brand text-xs font-bold text-white transition hover:bg-brand-hover"
            >
              {copy.menuButton.slice(0, 1)}
            </Link>
          )}
        </div>
      ) : null}
    </aside>
  );
}

function SettingsIconLink({ item }: { item: { href: string; label: string; active: boolean } }) {
  return (
    <Link
      href={item.href}
      title={item.label}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className={`grid size-10 shrink-0 place-items-center rounded-xl border transition lg:size-9 ${
        item.active
          ? "border-brand/30 bg-brand/10 text-brand"
          : "border-line text-muted hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      <Settings className="size-4" />
    </Link>
  );
}

function NavItemLink({
  item,
  collapsed,
}: {
  item: NavLink;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  const className = `relative flex items-center rounded-xl text-sm font-medium transition ${
    collapsed ? "justify-center px-2 py-2.5" : "min-h-10 gap-3 px-3 py-2.5"
  } ${
    item.active
      ? "bg-brand/10 text-brand"
      : "text-muted hover:bg-surface-muted hover:text-foreground"
  }`;
  const content = (
    <>
      {item.active && !collapsed ? (
        <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-brand" />
      ) : null}
      <Icon className="size-4 shrink-0" />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </>
  );
  if (item.locked) {
    return (
      <button type="button" title={item.label} aria-label={item.label} onClick={() => openPlanUpgrade()} className={className}>
        {content}
      </button>
    );
  }
  return (
    <Link
      href={item.href}
      title={item.label}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className={className}
    >
      {content}
    </Link>
  );
}

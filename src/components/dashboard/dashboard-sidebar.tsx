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
import { useMemo, type ComponentType } from "react";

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
};

type DashboardSidebarProps = {
  locale: Locale;
  copy: DashboardCopy;
  brand: string;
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
};

export function DashboardSidebar({ locale, copy, brand, pathname: serverPathname, businesses }: DashboardSidebarProps) {
  const pathname = useSyncedPathname(serverPathname);
  const { collapsed, toggle } = useSidebarCollapse();
  const currentId = businessIdFromPath(pathname);
  const business = businesses.find((item) => item.id.toLowerCase() === currentId) ?? null;
  const base = business ? `/${locale}/dashboard/businesses/${business.id}` : `/${locale}/dashboard`;

  const items = useMemo(() => {
    const allowed = business?.viewFeatures ? new Set(business.viewFeatures) : null;
    const canView = (feature: TeamFeature, fallback: boolean) => {
      if (!business) return fallback;
      if (business.canManage && allowed === null) return fallback;
      if (allowed) return allowed.has(feature);
      return fallback;
    };

    const link = (
      href: string,
      label: string,
      icon: Icon,
      active: boolean,
      show: boolean,
    ): NavLink => ({ href, label, icon, active, show });

    const canSeeDashboard = canView("dashboard", true);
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
        canView("menu", Boolean(business)),
      ),
      link(
        `${base}/menu/appearance`,
        copy.nav.design,
        Palette,
        Boolean(business) && pathname.includes("/menu/appearance"),
        canView("design", Boolean(business)),
      ),
      link(
        `${base}/menu/qr`,
        copy.nav.qr,
        QrCode,
        Boolean(business) && pathname.includes("/menu/qr"),
        canView("qr", Boolean(business)),
      ),
      link(
        `${base}/orders`,
        copy.nav.orders,
        ClipboardList,
        Boolean(business) && pathname.startsWith(`${base}/orders`) && !pathname.includes("/pos"),
        canView("orders", Boolean(business)),
      ),
      link(
        `${base}/pos`,
        copy.nav.pos,
        MonitorSmartphone,
        Boolean(business) && pathname.startsWith(`${base}/pos`),
        canView("pos", Boolean(business)),
      ),
      link(
        `${base}/tables`,
        copy.nav.tables,
        SquareStack,
        Boolean(business) && pathname.startsWith(`${base}/tables`),
        canView("tables", Boolean(business)),
      ),
      link(
        `${base}/reservations`,
        copy.nav.reservations,
        Armchair,
        Boolean(business) && pathname.startsWith(`${base}/reservations`),
        canView("reservations", Boolean(business)),
      ),
      link(
        `${base}/customers`,
        copy.nav.customers,
        Users,
        Boolean(business) && pathname.startsWith(`${base}/customers`),
        canView("customers", Boolean(business)),
      ),
      link(
        `${base}/ads`,
        copy.nav.ads,
        Megaphone,
        Boolean(business) && pathname.startsWith(`${base}/ads`),
        canView("ads", Boolean(business?.canManage)),
      ),
      link(
        `${base}/reviews`,
        copy.nav.reviews,
        Star,
        Boolean(business) && pathname.startsWith(`${base}/reviews`),
        canView("reviews", Boolean(business)),
      ),
      link(
        `${base}/coupons`,
        copy.nav.coupons,
        TicketPercent,
        Boolean(business) && pathname.startsWith(`${base}/coupons`),
        canView("coupons", Boolean(business)),
      ),
      link(
        `${base}/loyalty`,
        copy.nav.loyalty,
        Gift,
        Boolean(business) && pathname.startsWith(`${base}/loyalty`),
        canView("loyalty", Boolean(business?.canManage)),
      ),
      link(
        `${base}/tax`,
        copy.nav.tax,
        Percent,
        Boolean(business) && pathname.startsWith(`${base}/tax`),
        canView("tax", Boolean(business?.canManage)),
      ),
      link(
        `${base}/hr`,
        copy.nav.hr,
        UserCog,
        Boolean(business) && pathname.startsWith(`${base}/hr`),
        canView("hr", Boolean(business?.canManage)),
      ),
      link(
        `${base}/expenses`,
        copy.nav.expenses,
        Receipt,
        Boolean(business) && pathname.startsWith(`${base}/expenses`),
        canView("expenses", Boolean(business?.canManage)),
      ),
      link(
        `${base}/profit`,
        copy.nav.profit,
        TrendingUp,
        Boolean(business) && pathname.startsWith(`${base}/profit`),
        canView("profit", Boolean(business?.canManage)),
      ),
      link(
        `${base}/team`,
        copy.nav.team,
        Shield,
        Boolean(business) && pathname.startsWith(`${base}/team`),
        canView("team", Boolean(business?.canManage)),
      ),
      link(
        `${base}/analytics`,
        copy.nav.analytics,
        BarChart3,
        Boolean(business) && pathname.startsWith(`${base}/analytics`),
        canView("analytics", Boolean(business)),
      ),
      link(
        `${base}/domain`,
        copy.nav.domain,
        Globe,
        Boolean(business) && pathname.startsWith(`${base}/domain`),
        canView("domain", Boolean(business?.canManage)),
      ),
      link(
        `${base}/settings`,
        copy.nav.settings,
        Settings,
        Boolean(business)
          && (pathname.startsWith(`${base}/settings`) || pathname.startsWith(`${base}/delete`)),
        canView("settings", Boolean(business?.canManage)),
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

  return (
    <aside
      className={`flex h-full min-h-0 flex-col overflow-hidden border-e border-line bg-sidebar py-4 transition-[width,padding] duration-200 ${
        collapsed ? "px-2 lg:w-[4.5rem]" : "px-3 lg:w-[260px]"
      }`}
    >
      <div className={`flex shrink-0 items-center gap-2 px-1 ${collapsed ? "flex-col" : "justify-between"}`}>
        <Link
          href={`/${locale}/dashboard`}
          className={`flex min-w-0 items-center gap-2 py-1 ${collapsed ? "justify-center" : "px-1"}`}
          title={brand}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-sm font-semibold text-white">
            M
          </span>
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
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{business.name}</p>
                <p className="truncate text-xs text-muted">menu/{business.slug}</p>
              </div>
            ) : null}
          </div>
          {!collapsed ? (
            <Link
              href={`/menu/${business.slug}`}
              className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-xl bg-brand text-sm font-medium text-white transition hover:bg-brand-hover"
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

function NavItemLink({
  item,
  collapsed,
}: {
  item: NavLink;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      title={item.label}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className={`relative flex items-center rounded-xl text-sm font-medium transition ${
        collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5"
      } ${
        item.active
          ? "bg-brand/10 text-brand"
          : "text-muted hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      {item.active && !collapsed ? (
        <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-brand" />
      ) : null}
      <Icon className="size-4 shrink-0" />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </Link>
  );
}

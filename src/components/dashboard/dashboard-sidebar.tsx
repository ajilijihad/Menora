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
  QrCode,
  Settings,
  SquareStack,
  Star,
  TicketPercent,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";

import type { BusinessRole } from "@/lib/businesses/access";
import { businessIdFromPath } from "@/lib/businesses/ids";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { Locale } from "@/lib/i18n/locales";

import { useSidebarCollapse } from "./sidebar-collapse";
import { useSyncedPathname } from "./use-synced-pathname";

export type SidebarBusiness = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  canManage: boolean;
  role: BusinessRole;
};

type DashboardSidebarProps = {
  locale: Locale;
  copy: DashboardCopy;
  brand: string;
  pathname: string;
  businesses: SidebarBusiness[];
};

type Icon = ComponentType<{ className?: string }>;

export function DashboardSidebar({ locale, copy, brand, pathname: serverPathname, businesses }: DashboardSidebarProps) {
  const pathname = useSyncedPathname(serverPathname);
  const { collapsed, toggle } = useSidebarCollapse();
  const currentId = businessIdFromPath(pathname);
  const business = businesses.find((item) => item.id.toLowerCase() === currentId) ?? null;
  const base = business ? `/${locale}/dashboard/businesses/${business.id}` : `/${locale}/dashboard`;
  const items: { href: string; label: string; icon: Icon; active: boolean; show: boolean }[] = [
    {
      href: base,
      label: copy.nav.dashboard,
      icon: LayoutDashboard,
      active: pathname === `/${locale}/dashboard` || pathname === base,
      show: true,
    },
    {
      href: `${base}/menu`,
      label: copy.nav.menu,
      icon: UtensilsCrossed,
      active: Boolean(business) && pathname.startsWith(`${base}/menu`) && !pathname.includes("/appearance") && !pathname.includes("/qr"),
      show: Boolean(business),
    },
    {
      href: `${base}/menu/appearance`,
      label: copy.nav.design,
      icon: Palette,
      active: Boolean(business) && pathname.includes("/menu/appearance"),
      show: Boolean(business),
    },
    {
      href: `${base}/menu/qr`,
      label: copy.nav.qr,
      icon: QrCode,
      active: Boolean(business) && pathname.includes("/menu/qr"),
      show: Boolean(business),
    },
    {
      href: `${base}/orders`,
      label: copy.nav.orders,
      icon: ClipboardList,
      active: Boolean(business) && pathname.startsWith(`${base}/orders`) && !pathname.includes("/pos"),
      show: Boolean(business),
    },
    {
      href: `${base}/pos`,
      label: copy.nav.pos,
      icon: MonitorSmartphone,
      active: Boolean(business) && pathname.startsWith(`${base}/pos`),
      show: Boolean(business),
    },
    {
      href: `${base}/tables`,
      label: copy.nav.tables,
      icon: SquareStack,
      active: Boolean(business) && pathname.startsWith(`${base}/tables`),
      show: Boolean(business),
    },
    {
      href: `${base}/reservations`,
      label: copy.nav.reservations,
      icon: Armchair,
      active: Boolean(business) && pathname.startsWith(`${base}/reservations`),
      show: Boolean(business),
    },
    {
      href: `${base}/customers`,
      label: copy.nav.customers,
      icon: Users,
      active: Boolean(business) && pathname.startsWith(`${base}/customers`),
      show: Boolean(business),
    },
    {
      href: `${base}/ads`,
      label: copy.nav.ads,
      icon: Megaphone,
      active: Boolean(business) && pathname.startsWith(`${base}/ads`),
      show: Boolean(business?.canManage),
    },
    {
      href: `${base}/reviews`,
      label: copy.nav.reviews,
      icon: Star,
      active: Boolean(business) && pathname.startsWith(`${base}/reviews`),
      show: Boolean(business),
    },
    {
      href: `${base}/coupons`,
      label: copy.nav.coupons,
      icon: TicketPercent,
      active: Boolean(business) && pathname.startsWith(`${base}/coupons`),
      show: Boolean(business),
    },
    {
      href: `${base}/loyalty`,
      label: copy.nav.loyalty,
      icon: Gift,
      active: Boolean(business) && pathname.startsWith(`${base}/loyalty`),
      show: Boolean(business?.canManage),
    },
    {
      href: `${base}/analytics`,
      label: copy.nav.analytics,
      icon: BarChart3,
      active: Boolean(business) && pathname.startsWith(`${base}/analytics`),
      show: Boolean(business),
    },
    {
      href: `${base}/domain`,
      label: copy.nav.domain,
      icon: Globe,
      active: Boolean(business) && pathname.startsWith(`${base}/domain`),
      show: Boolean(business?.canManage),
    },
    {
      href: `/${locale}/dashboard/billing`,
      label: copy.nav.billing,
      icon: CreditCard,
      active: pathname.startsWith(`/${locale}/dashboard/billing`),
      show: !business && businesses.some((item) => item.role === "owner"),
    },
    {
      href: `${base}/settings`,
      label: copy.nav.settings,
      icon: Settings,
      active: Boolean(business) && (pathname.startsWith(`${base}/settings`) || pathname.startsWith(`${base}/delete`)),
      show: Boolean(business?.canManage),
    },
  ];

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
        {items.filter((item) => item.show).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              aria-current={item.active ? "page" : undefined}
              className={`relative flex items-center rounded-xl text-sm font-medium transition ${
                collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5"
              } ${
                item.active ? "bg-brand/10 text-brand" : "text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {item.active && !collapsed ? (
                <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-brand" />
              ) : null}
              <Icon className="size-4 shrink-0" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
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

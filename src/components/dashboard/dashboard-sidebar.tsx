"use client";

import {
  Armchair,
  BarChart3,
  ChevronDown,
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
  Settings,
  SquareStack,
  Star,
  TicketPercent,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ComponentType } from "react";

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

type NavLink = {
  href: string;
  label: string;
  icon: Icon;
  active: boolean;
  show: boolean;
};

type NavGroup = {
  id: string;
  label: string;
  icon: Icon;
  show: boolean;
  children: NavLink[];
};

type NavEntry =
  | { kind: "link"; item: NavLink }
  | { kind: "group"; group: NavGroup };

export function DashboardSidebar({ locale, copy, brand, pathname: serverPathname, businesses }: DashboardSidebarProps) {
  const pathname = useSyncedPathname(serverPathname);
  const { collapsed, toggle } = useSidebarCollapse();
  const currentId = businessIdFromPath(pathname);
  const business = businesses.find((item) => item.id.toLowerCase() === currentId) ?? null;
  const base = business ? `/${locale}/dashboard/businesses/${business.id}` : `/${locale}/dashboard`;

  const entries = useMemo<NavEntry[]>(() => {
    const link = (
      href: string,
      label: string,
      icon: Icon,
      active: boolean,
      show: boolean,
    ): NavLink => ({ href, label, icon, active, show });

    return [
      {
        kind: "link",
        item: link(
          base,
          copy.nav.dashboard,
          LayoutDashboard,
          pathname === `/${locale}/dashboard` || pathname === base,
          true,
        ),
      },
      {
        kind: "group",
        group: {
          id: "menu",
          label: copy.nav.groupMenu,
          icon: UtensilsCrossed,
          show: Boolean(business),
          children: [
            link(
              `${base}/menu`,
              copy.nav.menu,
              UtensilsCrossed,
              Boolean(business)
                && pathname.startsWith(`${base}/menu`)
                && !pathname.includes("/appearance")
                && !pathname.includes("/qr"),
              Boolean(business),
            ),
            link(
              `${base}/menu/appearance`,
              copy.nav.design,
              Palette,
              Boolean(business) && pathname.includes("/menu/appearance"),
              Boolean(business),
            ),
            link(
              `${base}/menu/qr`,
              copy.nav.qr,
              QrCode,
              Boolean(business) && pathname.includes("/menu/qr"),
              Boolean(business),
            ),
          ],
        },
      },
      {
        kind: "group",
        group: {
          id: "orders",
          label: copy.nav.groupOrders,
          icon: ClipboardList,
          show: Boolean(business),
          children: [
            link(
              `${base}/orders`,
              copy.nav.orders,
              ClipboardList,
              Boolean(business) && pathname.startsWith(`${base}/orders`) && !pathname.includes("/pos"),
              Boolean(business),
            ),
            link(
              `${base}/pos`,
              copy.nav.pos,
              MonitorSmartphone,
              Boolean(business) && pathname.startsWith(`${base}/pos`),
              Boolean(business),
            ),
          ],
        },
      },
      {
        kind: "group",
        group: {
          id: "floor",
          label: copy.nav.groupFloor,
          icon: SquareStack,
          show: Boolean(business),
          children: [
            link(
              `${base}/tables`,
              copy.nav.tables,
              SquareStack,
              Boolean(business) && pathname.startsWith(`${base}/tables`),
              Boolean(business),
            ),
            link(
              `${base}/reservations`,
              copy.nav.reservations,
              Armchair,
              Boolean(business) && pathname.startsWith(`${base}/reservations`),
              Boolean(business),
            ),
          ],
        },
      },
      {
        kind: "group",
        group: {
          id: "marketing",
          label: copy.nav.groupMarketing,
          icon: Megaphone,
          show: Boolean(business),
          children: [
            link(
              `${base}/customers`,
              copy.nav.customers,
              Users,
              Boolean(business) && pathname.startsWith(`${base}/customers`),
              Boolean(business),
            ),
            link(
              `${base}/ads`,
              copy.nav.ads,
              Megaphone,
              Boolean(business) && pathname.startsWith(`${base}/ads`),
              Boolean(business?.canManage),
            ),
            link(
              `${base}/reviews`,
              copy.nav.reviews,
              Star,
              Boolean(business) && pathname.startsWith(`${base}/reviews`),
              Boolean(business),
            ),
            link(
              `${base}/coupons`,
              copy.nav.coupons,
              TicketPercent,
              Boolean(business) && pathname.startsWith(`${base}/coupons`),
              Boolean(business),
            ),
            link(
              `${base}/loyalty`,
              copy.nav.loyalty,
              Gift,
              Boolean(business) && pathname.startsWith(`${base}/loyalty`),
              Boolean(business?.canManage),
            ),
          ],
        },
      },
      {
        kind: "group",
        group: {
          id: "business",
          label: copy.nav.groupBusiness,
          icon: Settings,
          show: Boolean(business),
          children: [
            link(
              `${base}/tax`,
              copy.nav.tax,
              Percent,
              Boolean(business) && pathname.startsWith(`${base}/tax`),
              Boolean(business?.canManage),
            ),
            link(
              `${base}/analytics`,
              copy.nav.analytics,
              BarChart3,
              Boolean(business) && pathname.startsWith(`${base}/analytics`),
              Boolean(business),
            ),
            link(
              `${base}/domain`,
              copy.nav.domain,
              Globe,
              Boolean(business) && pathname.startsWith(`${base}/domain`),
              Boolean(business?.canManage),
            ),
            link(
              `${base}/settings`,
              copy.nav.settings,
              Settings,
              Boolean(business)
                && (pathname.startsWith(`${base}/settings`) || pathname.startsWith(`${base}/delete`)),
              Boolean(business?.canManage),
            ),
          ],
        },
      },
      {
        kind: "link",
        item: link(
          `/${locale}/dashboard/billing`,
          copy.nav.billing,
          CreditCard,
          pathname.startsWith(`/${locale}/dashboard/billing`),
          !business && businesses.some((item) => item.role === "owner"),
        ),
      },
    ];
  }, [base, business, businesses, copy.nav, locale, pathname]);

  const visibleEntries = useMemo(
    () =>
      entries
        .map((entry) => {
          if (entry.kind === "link") {
            return entry.item.show ? entry : null;
          }
          const children = entry.group.children.filter((child) => child.show);
          if (!entry.group.show || children.length === 0) {
            return null;
          }
          return { kind: "group" as const, group: { ...entry.group, children } };
        })
        .filter((entry): entry is NavEntry => entry !== null),
    [entries],
  );

  const activeGroupId = useMemo(() => {
    for (const entry of visibleEntries) {
      if (entry.kind === "group" && entry.group.children.some((child) => child.active)) {
        return entry.group.id;
      }
    }
    return null;
  }, [visibleEntries]);

  const groupIdsKey = useMemo(
    () =>
      visibleEntries
        .filter((entry) => entry.kind === "group")
        .map((entry) => (entry.kind === "group" ? entry.group.id : ""))
        .join("|"),
    [visibleEntries],
  );

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeGroupId) return;
    const ids = groupIdsKey ? groupIdsKey.split("|") : [];
    setOpenGroups((current) => {
      const next: Record<string, boolean> = {};
      let changed = false;
      for (const id of ids) {
        const shouldOpen = id === activeGroupId;
        next[id] = shouldOpen;
        if (current[id] !== shouldOpen) changed = true;
      }
      if (!changed && current[activeGroupId] !== true) changed = true;
      return changed ? next : current;
    });
  }, [activeGroupId, groupIdsKey]);

  function isGroupOpen(group: NavGroup) {
    if (collapsed) return false;
    if (openGroups[group.id] !== undefined) return openGroups[group.id];
    // Only the active section starts open; others stay closed until toggled.
    return group.children.some((child) => child.active);
  }

  function toggleGroup(groupId: string) {
    const ids = groupIdsKey ? groupIdsKey.split("|") : [];
    setOpenGroups((current) => {
      const wasOpen = current[groupId] ?? activeGroupId === groupId;
      // Accordion: opening one section closes the rest.
      const next: Record<string, boolean> = {};
      for (const id of ids) {
        next[id] = id === groupId ? !wasOpen : false;
      }
      return next;
    });
  }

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
        {visibleEntries.map((entry) => {
          if (entry.kind === "link") {
            return <NavItemLink key={entry.item.href} item={entry.item} collapsed={collapsed} />;
          }

          const { group } = entry;
          const open = isGroupOpen(group);
          const groupActive = group.children.some((child) => child.active);
          const GroupIcon = group.icon;
          const firstChild = group.children[0];

          if (collapsed) {
            return (
              <Link
                key={group.id}
                href={firstChild?.href ?? base}
                title={group.label}
                aria-label={group.label}
                aria-current={groupActive ? "page" : undefined}
                className={`relative flex items-center justify-center rounded-xl px-2 py-2.5 text-sm font-medium transition ${
                  groupActive ? "bg-brand/10 text-brand" : "text-muted hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                <GroupIcon className="size-4 shrink-0" />
              </Link>
            );
          }

          return (
            <div key={group.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={open}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  groupActive ? "bg-brand/10 text-brand" : "text-muted hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                {groupActive ? (
                  <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-brand" />
                ) : null}
                <GroupIcon className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-start">{group.label}</span>
                <ChevronDown
                  className={`size-4 shrink-0 opacity-60 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open ? (
                <div className="ms-3 space-y-0.5 border-s border-line ps-2">
                  {group.children.map((child) => (
                    <NavItemLink key={child.href} item={child} collapsed={false} nested />
                  ))}
                </div>
              ) : null}
            </div>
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

function NavItemLink({
  item,
  collapsed,
  nested = false,
}: {
  item: NavLink;
  collapsed: boolean;
  nested?: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      title={item.label}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className={`relative flex items-center rounded-xl text-sm font-medium transition ${
        collapsed ? "justify-center px-2 py-2.5" : nested ? "gap-2.5 px-2.5 py-2" : "gap-3 px-3 py-2.5"
      } ${
        item.active
          ? nested
            ? "text-brand"
            : "bg-brand/10 text-brand"
          : "text-muted hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      {item.active && !collapsed && !nested ? (
        <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-brand" />
      ) : null}
      <Icon className="size-4 shrink-0" />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </Link>
  );
}

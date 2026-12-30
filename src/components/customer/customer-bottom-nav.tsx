"use client";

import { Home, ReceiptText, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";

type Props = {
  locale: Locale;
  copy: OrdersCopy;
  homeHref?: string;
};

export function CustomerBottomNav({ locale, copy, homeHref }: Props) {
  const pathname = usePathname() || `/${locale}/account`;
  const onMenu = pathname.includes("/menu/");
  const homePath = homeHref ?? `/${locale}/account/home`;
  const items = [
    {
      id: "home",
      href: homePath,
      label: copy.navHome,
      icon: Home,
      active: onMenu || pathname.includes("/account/home"),
    },
    {
      id: "orders",
      href: `/${locale}/account/orders`,
      label: copy.navOrders,
      icon: ReceiptText,
      active: pathname.includes("/account/orders"),
    },
    {
      id: "account",
      href: `/${locale}/account`,
      label: copy.navAccount,
      icon: UserRound,
      active:
        (pathname === `/${locale}/account` || pathname === `/${locale}/account/`)
        || pathname.includes("/account/addresses")
        || pathname.includes("/account/coupons"),
    },
  ] as const;

  return (
    <nav
      aria-label={copy.navHome}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--menu-primary)]/15 bg-[var(--menu-bg)] pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className={`relative flex flex-col items-center gap-1 px-2 py-2.5 text-[11px] ${
                  item.active
                    ? "font-semibold text-[var(--menu-primary)]"
                    : "font-medium text-[var(--menu-text)]/55"
                }`}
              >
                <span
                  className={`grid size-8 place-items-center rounded-xl ${
                    item.active
                      ? "bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
                      : "text-current"
                  }`}
                >
                  <Icon className="size-5" strokeWidth={item.active ? 2.4 : 1.8} />
                </span>
                <span>{item.label}</span>
                {item.active ? (
                  <span className="absolute inset-x-8 bottom-0 h-0.5 rounded-full bg-[var(--menu-primary)]" />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

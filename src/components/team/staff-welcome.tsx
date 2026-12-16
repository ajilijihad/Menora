import Link from "next/link";

import { Notice } from "@/components/auth/notice";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { TeamFeature } from "@/lib/team/features";
import type { Locale } from "@/lib/i18n/locales";

const FEATURE_HREF: Partial<Record<TeamFeature, string>> = {
  pos: "pos",
  orders: "orders",
  reservations: "reservations",
  tables: "tables",
  menu: "menu",
  customers: "customers",
  reviews: "reviews",
  coupons: "coupons",
  analytics: "analytics",
  ads: "ads",
  loyalty: "loyalty",
  tax: "tax",
  hr: "hr",
  expenses: "expenses",
  profit: "profit",
  team: "team",
  domain: "domain",
  settings: "settings",
  design: "menu/appearance",
  qr: "menu/qr",
};

export function StaffWelcome({
  locale,
  businessId,
  businessName,
  copy,
  features,
  denied,
}: {
  locale: Locale;
  businessId: string;
  businessName: string;
  copy: TeamCopy;
  features: TeamFeature[];
  denied?: boolean;
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}`;
  const links = features
    .filter((feature) => feature !== "dashboard" && FEATURE_HREF[feature])
    .map((feature) => ({
      feature,
      href: `${base}/${FEATURE_HREF[feature]}`,
      label: copy.features[feature],
    }));

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 py-4 sm:gap-6 sm:px-6 sm:py-10">
      {denied ? <Notice tone="error">{copy.noAccess}</Notice> : null}
      <div className="rounded-3xl border border-line bg-surface p-5 text-center sm:p-8 shadow-[var(--shadow-card)]">
        <p className="break-words text-sm font-medium text-brand">{businessName}</p>
        <h1 className="mt-2 break-words text-xl sm:text-2xl font-semibold tracking-tight">{copy.welcomeTitle}</h1>
        <p className="mt-2 text-sm text-muted">{copy.welcomeBody}</p>
        {links.length > 0 ? (
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {links.map((link) => (
              <li key={link.feature} className="max-w-full">
                <Link
                  href={link.href}
                  className="inline-flex min-h-10 max-w-full items-center rounded-full border border-brand/30 bg-brand/10 px-4 text-sm font-medium text-brand transition hover:bg-brand/15"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-muted">{copy.welcomeEmpty}</p>
        )}
      </div>
    </main>
  );
}

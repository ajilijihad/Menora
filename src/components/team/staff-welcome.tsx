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
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-10 sm:px-6">
      {denied ? <Notice tone="error">{copy.noAccess}</Notice> : null}
      <div className="rounded-3xl border border-line bg-surface p-8 text-center shadow-[var(--shadow-card)]">
        <p className="text-sm font-medium text-brand">{businessName}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{copy.welcomeTitle}</h1>
        <p className="mt-2 text-sm text-muted">{copy.welcomeBody}</p>
        {links.length > 0 ? (
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {links.map((link) => (
              <li key={link.feature}>
                <Link
                  href={link.href}
                  className="inline-flex h-10 items-center rounded-full border border-brand/30 bg-brand/10 px-4 text-sm font-medium text-brand transition hover:bg-brand/15"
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

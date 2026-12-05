import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CustomerAuthShell } from "@/components/auth/customer-auth-shell";
import { CustomerRegisterForm } from "@/components/auth/customer-register-form";
import { Notice } from "@/components/auth/notice";
import { LoadingState } from "@/components/states/loading-state";
import { safeNextPath } from "@/lib/auth/paths";
import { hasPublicSupabaseEnv } from "@/lib/env/public";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).orders.customerRegisterTitle,
    robots: { index: false, follow: false },
  };
}

export default function CustomerRegisterPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<LoadingState fullscreen />}>
      <CustomerRegisterContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CustomerRegisterContent({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const query = await searchParams;
  const dict = getDictionary(locale);
  const orders = dict.orders;
  const nextPath = safeNextPath(typeof query.next === "string" ? query.next : null);
  const backHref = menuBackHref(nextPath, locale);
  const suffix = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";

  return (
    <CustomerAuthShell
      locale={locale}
      copy={orders}
      title={orders.customerRegisterTitle}
      body={orders.customerRegisterBody}
      backHref={backHref}
      englishHref={`/en/account/register${suffix}`}
      arabicHref={`/ar/account/register${suffix}`}
    >
      {hasPublicSupabaseEnv() ? null : (
        <div className="mb-4">
          <Notice tone="error">{dict.messages.unconfigured}</Notice>
        </div>
      )}
      <CustomerRegisterForm locale={locale} dict={dict} orders={orders} nextPath={nextPath} />
    </CustomerAuthShell>
  );
}

function menuBackHref(nextPath: string | null, locale: Locale): string | null {
  if (!nextPath) return null;
  const path = nextPath.split("?")[0] ?? "";
  if (path === `/${locale}/menu` || path.startsWith(`/${locale}/menu/`)) {
    return nextPath;
  }
  return null;
}

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CustomerAuthShell } from "@/components/auth/customer-auth-shell";
import { CustomerBusinessSession } from "@/components/auth/customer-business-session";
import { CustomerLoginForm } from "@/components/auth/customer-login-form";
import { Notice } from "@/components/auth/notice";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { isCustomerAccount } from "@/lib/auth/account-kind";
import { messageFromQuery } from "@/lib/auth/messages";
import { safeNextPath } from "@/lib/auth/paths";
import { hasPublicSupabaseEnv } from "@/lib/env/public";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).orders.customerLoginTitle,
    robots: { index: false, follow: false },
  };
}

export default function CustomerLoginPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <CustomerLoginContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CustomerLoginContent({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const query = await searchParams;
  const dict = getDictionary(locale);
  const orders = dict.orders;
  const nextPath = safeNextPath(typeof query.next === "string" ? query.next : null);
  const notice = messageFromQuery(query.error) ?? messageFromQuery(query.notice);
  const backHref = menuBackHref(nextPath, locale);
  const suffix = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
  const user = await getAuthenticatedUser();
  const profile = user ? await getOwnProfile() : null;
  if (user && isCustomerAccount(profile?.account_kind)) {
    redirect(nextPath ?? `/${locale}/account`);
  }
  const businessSession = Boolean(user);

  return (
    <CustomerAuthShell
      locale={locale}
      copy={orders}
      title={businessSession ? orders.businessSessionTitle : orders.customerLoginTitle}
      body={businessSession ? orders.businessSessionBody : orders.customerLoginBody}
      backHref={backHref}
      nextPath={nextPath}
      englishHref={`/en/account/login${suffix}`}
      arabicHref={`/ar/account/login${suffix}`}
    >
      {hasPublicSupabaseEnv() ? null : (
        <div className="mb-4">
          <Notice tone="error">{dict.messages.unconfigured}</Notice>
        </div>
      )}
      {businessSession ? (
        <CustomerBusinessSession locale={locale} copy={orders} nextPath={nextPath} />
      ) : (
        <CustomerLoginForm
          locale={locale}
          dict={dict}
          orders={orders}
          nextPath={nextPath}
          notice={notice}
        />
      )}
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

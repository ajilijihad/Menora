import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { AdminNav } from "@/components/admin/admin-nav";
import { LoadingState } from "@/components/states/loading-state";
import { StatusPanel, statusActionClassName } from "@/components/states/status-panel";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { requirePlatformAdmin } from "@/modules/admin/guard";

export default function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense
      fallback={
        <LoadingState fullscreen />
      }
    >
      <AdminGuard params={params}>{children}</AdminGuard>
    </Suspense>
  );
}

async function AdminGuard({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const access = await requirePlatformAdmin();
  if (!access.ok && access.status === 401) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/admin`)}`);
  }
  if (!access.ok) {
    const dict = getDictionary(locale);
    return (
      <main className="flex flex-1 flex-col justify-center">
        <StatusPanel title={dict.admin.deniedTitle} description={dict.admin.deniedDescription}>
          <Link href={`/${locale}/dashboard`} className={statusActionClassName}>
            {dict.admin.backToDashboard}
          </Link>
        </StatusPanel>
      </main>
    );
  }

  const dict = getDictionary(locale);
  return (
    <>
      <AdminNav locale={locale} copy={dict.admin} />
      {children}
    </>
  );
}

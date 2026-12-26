import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { NotificationsPageList } from "@/components/notifications/notifications-page-list";
import { LoadingState } from "@/components/states/loading-state";
import { canEditMenu } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listBusinessNotifications } from "@/modules/notifications/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).notifications.title,
    robots: { index: false, follow: false },
  };
}

export default function NotificationsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <NotificationsContent params={params} />
    </Suspense>
  );
}

async function NotificationsContent({ params }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, (id) => listBusinessNotifications(id, 200));
  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const dict = getDictionary(locale);
  const notifications = await loading;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{dict.notifications.title}</h1>
        <p className="mt-1 text-sm text-muted">{dict.notifications.description}</p>
      </div>
      <NotificationsPageList
        locale={locale}
        businessId={business.id}
        copy={dict.notifications}
        initialNotifications={notifications}
      />
    </main>
  );
}

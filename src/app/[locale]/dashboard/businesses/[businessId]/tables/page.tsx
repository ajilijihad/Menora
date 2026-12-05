import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FloorPlanEditor } from "@/components/tables/floor-plan-editor";
import { LoadingState } from "@/components/states/loading-state";
import { canEditMenu } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { TableMessageCode } from "@/lib/tables/schema";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listFloorElements, listRestaurantTables } from "@/modules/tables/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).tables.title, robots: { index: false, follow: false } };
}

export default function TablesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <TablesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TablesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const dict = getDictionary(locale);
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeCode =
    notice && notice in dict.tables.messages ? (notice as TableMessageCode) : null;

  const [tables, elements] = await Promise.all([
    listRestaurantTables(business.id),
    listFloorElements(business.id),
  ]);

  return (
    <main className="absolute inset-0 z-[1] flex flex-col overflow-hidden bg-background p-2 sm:p-3">
      <FloorPlanEditor
        locale={locale}
        businessId={business.id}
        copy={dict.tables}
        initialTables={tables}
        initialElements={elements}
        notice={noticeCode}
      />
    </main>
  );
}

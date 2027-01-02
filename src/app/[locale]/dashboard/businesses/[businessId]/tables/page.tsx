import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FloorPlanEditor } from "@/components/tables/floor-plan-editor";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { TableMessageCode } from "@/lib/tables/schema";
import { preload } from "@/modules/businesses/preload";
import { getFeatureCapabilities } from "@/modules/team/permissions";
import { listFloorAreas, listFloorElements, listRestaurantTables } from "@/modules/tables/queries";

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
        <LoadingState fill />
      }
    >
      <TablesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TablesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const floorLoading = preload(businessId, (id) =>
    Promise.all([listFloorAreas(id), listRestaurantTables(id), listFloorElements(id)]),
  );
  const caps = await getFeatureCapabilities(businessId, "tables");
  if (!caps.business || !caps.canView) notFound();

  const dict = getDictionary(locale);
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeCode =
    notice && notice in dict.tables.messages ? (notice as TableMessageCode) : null;

  const [areas, tables, elements] = await floorLoading;

  return (
    <main className="absolute inset-0 z-[1] flex flex-col overflow-hidden bg-background p-2 sm:p-3">
      <FloorPlanEditor
        key={[
          areas.map((area) => area.id).join(","),
          tables.map((table) => `${table.id}:${table.occupied}:${table.reservedNow}:${table.hasReservations}`).join("|"),
        ].join("::")}
        businessId={caps.business.id}
        copy={dict.tables}
        initialAreas={areas}
        initialTables={tables}
        initialElements={elements}
        notice={noticeCode}
        canCreate={caps.canCreate}
        canEdit={caps.canEdit}
        canDelete={caps.canDelete}
      />
    </main>
  );
}

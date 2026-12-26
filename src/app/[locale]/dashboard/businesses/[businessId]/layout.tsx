import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";

import { DynamicMarker } from "@/components/navigation/dynamic-marker";
import { LoadingState } from "@/components/states/loading-state";
import { isLocale } from "@/lib/i18n/locales";
import { enforceStaffFeaturePath } from "@/modules/team/guard";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string; businessId: string }>;
};

export default function BusinessDashboardLayout({ children, params }: LayoutProps) {
  return (
    <>
      <Suspense
        fallback={
          <main className="flex flex-1 flex-col justify-center">
            <LoadingState fullscreen />
          </main>
        }
      >
        <StaffFeatureGate params={params}>{children}</StaffFeatureGate>
      </Suspense>
      <DynamicMarker />
    </>
  );
}

async function StaffFeatureGate({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string; businessId: string }>;
}) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  await enforceStaffFeaturePath(locale, businessId);
  return children;
}

import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";

import { DynamicMarker } from "@/components/navigation/dynamic-marker";
import { LoadingState } from "@/components/states/loading-state";
import { isLocale } from "@/lib/i18n/locales";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { enforcePlanFeaturePath, enforceStaffFeaturePath } from "@/modules/team/guard";
import {
  getBusinessFeatureAccess,
  isStaffOnlyAccount,
  listMyStaffAssignments,
} from "@/modules/team/queries";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string; businessId: string }>;
};

export default function BusinessDashboardLayout({ children, params }: LayoutProps) {
  return (
    <>
      <Suspense
        fallback={
          <LoadingState fill />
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
  // Load the independent plan and staff reads together, then apply redirects
  // in the same order as before so a blocked page still lands on the same notice.
  await Promise.all([
    loadBusinessEntitlement(businessId),
    isStaffOnlyAccount(),
    listMyStaffAssignments(),
    getBusinessFeatureAccess(businessId),
  ]);
  await enforcePlanFeaturePath(locale, businessId);
  await enforceStaffFeaturePath(locale, businessId);
  return children;
}

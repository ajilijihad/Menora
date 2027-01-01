import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";

import { SuspendedBusinessDialog } from "@/components/dashboard/suspended-business-dialog";
import { DynamicMarker } from "@/components/navigation/dynamic-marker";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { getMyBusiness } from "@/modules/businesses/queries";
import { enforcePlanFeaturePath, enforceStaffFeaturePath } from "@/modules/team/guard";
import {
  getBusinessFeatureAccess,
  isStaffOnlyAccount,
  listMyStaffAssignments,
  resolveStaffLandingPath,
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
  const [business, , staffOnly] = await Promise.all([
    getMyBusiness(businessId),
    loadBusinessEntitlement(businessId),
    isStaffOnlyAccount(),
    listMyStaffAssignments(),
    getBusinessFeatureAccess(businessId),
  ]);
  if (business?.suspendedAt) {
    const copy = getDictionary(locale).dashboard;
    const staffHome = staffOnly ? await resolveStaffLandingPath(locale) : null;
    return (
      <SuspendedBusinessDialog
        title={copy.suspendedTitle}
        body={copy.suspendedBody}
        closeLabel={copy.suspendedClose}
        homeHref={staffHome ?? `/${locale}/dashboard`}
      />
    );
  }
  await enforcePlanFeaturePath(locale, businessId);
  await enforceStaffFeaturePath(locale, businessId);
  return children;
}

import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { businessHomePath, featureFromBusinessPathname } from "@/lib/team/paths";
import {
  canAccessFeature,
  getBusinessFeatureAccess,
  isStaffOnlyAccount,
  listMyStaffAssignments,
  resolveStaffLandingPath,
  viewableFeatures,
} from "@/modules/team/queries";

/** For staff with a team role, block feature URLs they cannot view and send them home. */
export async function enforceStaffFeaturePath(locale: string, businessId: string): Promise<void> {
  // Staff accounts created under a business may only open that business.
  const [staffOnly, assignments, access] = await Promise.all([
    isStaffOnlyAccount(),
    listMyStaffAssignments(),
    getBusinessFeatureAccess(businessId),
  ]);
  if (staffOnly && !assignments.some((assignment) => assignment.businessId === businessId)) {
    const home = await resolveStaffLandingPath(locale);
    redirect(home ?? `/${locale}/dashboard`);
  }

  if (!access?.isStaffRole) return;

  const headerList = await headers();
  const pathname = headerList.get("x-menor-pathname") ?? "";
  const mapped = featureFromBusinessPathname(pathname, businessId);
  if (!mapped || mapped === "home") return;

  if (canAccessFeature(access, mapped, "view")) return;

  redirect(businessHomePath(locale, businessId, "no_access"));
}

export async function staffViewFeatures(businessId: string) {
  const access = await getBusinessFeatureAccess(businessId);
  if (!access?.isStaffRole) return null;
  return viewableFeatures(access);
}

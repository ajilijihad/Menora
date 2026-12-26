import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { planAllowsFeature } from "@/lib/billing/plan-features";
import { businessHomePath, featureFromBusinessPathname } from "@/lib/team/paths";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import {
  canAccessFeature,
  getBusinessFeatureAccess,
  isStaffOnlyAccount,
  listMyStaffAssignments,
  resolveStaffLandingPath,
} from "@/modules/team/queries";

/** Block a business page when the account plan does not include that feature. */
export async function enforcePlanFeaturePath(locale: string, businessId: string): Promise<void> {
  const headerList = await headers();
  const pathname = headerList.get("x-menor-pathname") ?? "";
  const mapped = featureFromBusinessPathname(pathname, businessId);
  if (!mapped || mapped === "home") return;

  const entitlement = await loadBusinessEntitlement(businessId);
  if (planAllowsFeature(entitlement, mapped)) return;

  redirect(businessHomePath(locale, businessId, "plan"));
}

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

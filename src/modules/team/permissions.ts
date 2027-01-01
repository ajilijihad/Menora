import "server-only";

import { planAllowsFeature } from "@/lib/billing/plan-features";
import type { BusinessRecord } from "@/lib/businesses/record";
import type { TeamAction, TeamFeature } from "@/lib/team/features";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { getMyBusiness } from "@/modules/businesses/queries";
import { canAccessFeature, getBusinessFeatureAccess } from "@/modules/team/queries";

export type FeaturePermissionResult =
  | { ok: true; business: BusinessRecord }
  | { ok: false; reason: "not_found" | "forbidden" };

/** Server-side gate for staff team roles and classic membership defaults. */
export async function requireFeaturePermission(
  businessId: string,
  feature: TeamFeature,
  action: TeamAction,
): Promise<FeaturePermissionResult> {
  const business = await getMyBusiness(businessId);
  if (!business) return { ok: false, reason: "not_found" };
  if (business.suspendedAt) return { ok: false, reason: "forbidden" };

  const [access, entitlement] = await Promise.all([
    getBusinessFeatureAccess(businessId),
    loadBusinessEntitlement(businessId),
  ]);
  if (!planAllowsFeature(entitlement, feature) || !access || !canAccessFeature(access, feature, action)) {
    return { ok: false, reason: "forbidden" };
  }

  return { ok: true, business };
}

export async function getFeatureCapabilities(
  businessId: string,
  feature: TeamFeature,
): Promise<{
  business: BusinessRecord | null;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}> {
  const business = await getMyBusiness(businessId);
  if (!business) {
    return { business: null, canView: false, canCreate: false, canEdit: false, canDelete: false };
  }
  const [access, entitlement] = await Promise.all([
    getBusinessFeatureAccess(businessId),
    loadBusinessEntitlement(businessId),
  ]);
  const allowed = planAllowsFeature(entitlement, feature);
  return {
    business,
    canView: allowed && canAccessFeature(access, feature, "view"),
    canCreate: allowed && canAccessFeature(access, feature, "create"),
    canEdit: allowed && canAccessFeature(access, feature, "edit"),
    canDelete: allowed && canAccessFeature(access, feature, "delete"),
  };
}

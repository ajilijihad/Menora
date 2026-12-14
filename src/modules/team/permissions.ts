import "server-only";

import type { BusinessRecord } from "@/lib/businesses/record";
import type { TeamAction, TeamFeature } from "@/lib/team/features";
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

  const access = await getBusinessFeatureAccess(businessId);
  if (!access || !canAccessFeature(access, feature, action)) {
    return { ok: false, reason: "forbidden" };
  }

  return { ok: true, business };
}

export async function requireFeaturePermissions(
  businessId: string,
  feature: TeamFeature,
  actions: TeamAction[],
): Promise<FeaturePermissionResult> {
  const business = await getMyBusiness(businessId);
  if (!business) return { ok: false, reason: "not_found" };

  const access = await getBusinessFeatureAccess(businessId);
  if (!access) return { ok: false, reason: "forbidden" };

  for (const action of actions) {
    if (!canAccessFeature(access, feature, action)) {
      return { ok: false, reason: "forbidden" };
    }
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
  const access = await getBusinessFeatureAccess(businessId);
  return {
    business,
    canView: canAccessFeature(access, feature, "view"),
    canCreate: canAccessFeature(access, feature, "create"),
    canEdit: canAccessFeature(access, feature, "edit"),
    canDelete: canAccessFeature(access, feature, "delete"),
  };
}

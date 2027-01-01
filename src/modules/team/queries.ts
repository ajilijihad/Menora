import "server-only";

import { cache } from "react";

import {
  allTeamPermissions,
  editorDefaultPermissions,
  hasPermission,
  isTeamAction,
  isTeamFeature,
  permissionKey,
  type TeamAction,
  type TeamFeature,
  type TeamPermissionKey,
} from "@/lib/team/features";
import { staffLandingPath } from "@/lib/team/paths";
import { parseTeamRoleIcon, type TeamRoleIcon } from "@/lib/team/role-icons";
import { canEditBusiness, type BusinessRole } from "@/lib/businesses/access";
import { getAuthenticatedUser } from "@/modules/auth";
import { getMyBusiness, listMyBusinesses } from "@/modules/businesses/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { throwQueryError } from "@/lib/supabase/query-error";

export type TeamRoleRecord = {
  id: string;
  businessId: string;
  name: string;
  description: string | null;
  icon: TeamRoleIcon | null;
  createdAt: string;
  staffCount: number;
  permissions: TeamPermissionKey[];
};

export function toPermissionKeys(
  rows: { feature: string; action: string }[] | null | undefined,
): TeamPermissionKey[] {
  const keys: TeamPermissionKey[] = [];
  for (const row of rows ?? []) {
    if (!isTeamFeature(row.feature) || !isTeamAction(row.action)) continue;
    keys.push(permissionKey(row.feature, row.action));
  }
  return keys;
}

export async function listTeamRoles(businessId: string): Promise<TeamRoleRecord[]> {
  const supabase = await createServerSupabaseClient();
  const staffQuery = supabase
    .from("hr_employees")
    .select("team_role_id")
    .eq("business_id", businessId)
    .not("team_role_id", "is", null);
  const withIcon = await supabase
    .from("team_roles")
    .select("id, business_id, name, description, icon, created_at, team_role_permissions(feature, action)")
    .eq("business_id", businessId)
    .order("name", { ascending: true });
  const missingIcon =
    withIcon.error?.code === "42703" ||
    withIcon.error?.code === "PGRST204" ||
    Boolean(withIcon.error?.message.includes("icon"));
  const rolesQuery = missingIcon
    ? await supabase
        .from("team_roles")
        .select("id, business_id, name, description, created_at, team_role_permissions(feature, action)")
        .eq("business_id", businessId)
        .order("name", { ascending: true })
    : withIcon;
  const [{ data, error }, { data: staffRows }] = await Promise.all([rolesQuery, staffQuery]);
  if (error) throwQueryError(error);

  const counts = new Map<string, number>();
  for (const row of staffRows ?? []) {
    if (!row.team_role_id) continue;
    counts.set(row.team_role_id, (counts.get(row.team_role_id) ?? 0) + 1);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    description: row.description,
    icon: parseTeamRoleIcon("icon" in row ? row.icon : null),
    createdAt: row.created_at,
    staffCount: counts.get(row.id) ?? 0,
    permissions: toPermissionKeys(
      row.team_role_permissions as { feature: string; action: string }[] | null,
    ),
  }));
}


export async function listTeamRoleOptions(
  businessId: string,
): Promise<{ id: string; name: string }[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("team_roles")
    .select("id, name")
    .eq("business_id", businessId)
    .order("name", { ascending: true });
  if (error) throwQueryError(error);
  return (data ?? []).map((row) => ({ id: row.id, name: row.name }));
}

export type StaffAssignment = {
  businessId: string;
  employeeId: string;
  teamRoleId: string | null;
  teamRoleName: string | null;
};

export const getMyStaffEmployee = cache(async function getMyStaffEmployee(businessId: string): Promise<{
  id: string;
  teamRoleId: string | null;
  teamRoleName: string | null;
} | null> {
  const user = await getAuthenticatedUser();
  if (!user) return null;
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("hr_employees")
    .select("id, team_role_id, team_roles(name)")
    .eq("business_id", businessId)
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (error) throwQueryError(error);
  if (!data) return null;
  const roleRow = data.team_roles as { name: string } | { name: string }[] | null;
  const teamRoleName = Array.isArray(roleRow) ? (roleRow[0]?.name ?? null) : (roleRow?.name ?? null);
  return { id: data.id, teamRoleId: data.team_role_id, teamRoleName };
});

/** All businesses where the signed-in user is an HR staff account. */
export const listMyStaffAssignments = cache(async function listMyStaffAssignments(): Promise<StaffAssignment[]> {
  const user = await getAuthenticatedUser();
  if (!user) return [];
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("hr_employees")
    .select("id, business_id, team_role_id, team_roles(name)")
    .eq("auth_user_id", user.id);
  if (error) throwQueryError(error);
  return (data ?? []).map((row) => {
    const roleRow = row.team_roles as { name: string } | { name: string }[] | null;
    const teamRoleName = Array.isArray(roleRow) ? (roleRow[0]?.name ?? null) : (roleRow?.name ?? null);
    return {
      businessId: row.business_id,
      employeeId: row.id,
      teamRoleId: row.team_role_id,
      teamRoleName,
    };
  });
});

/**
 * True when the user only has staff (HR) memberships — no owner/manager businesses.
 * Staff accounts created from a business stay bound to that business.
 */
export const isStaffOnlyAccount = cache(async function isStaffOnlyAccount(): Promise<boolean> {
  const assignments = await listMyStaffAssignments();
  if (assignments.length === 0) return false;
  const businesses = await listMyBusinesses();
  return !businesses.some((business) => canEditBusiness(business.role));
});

/** Post-login /dashboard home for staff-only users; null for owners/managers. */
export async function resolveStaffLandingPath(locale: string): Promise<string | null> {
  if (!(await isStaffOnlyAccount())) return null;
  const assignments = await listMyStaffAssignments();
  const businesses = await listMyBusinesses();
  const openIds = new Set(businesses.filter((business) => !business.suspendedAt).map((business) => business.id));
  const primary =
    assignments.find((assignment) => openIds.has(assignment.businessId)) ??
    null;
  if (!primary) return null;
  const access = await getBusinessFeatureAccess(primary.businessId);
  return staffLandingPath(locale, primary.businessId, viewableFeatures(access));
}

export async function loadRolePermissionSet(roleId: string): Promise<Set<TeamPermissionKey>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("team_role_permissions")
    .select("feature, action")
    .eq("role_id", roleId);
  if (error) throwQueryError(error);
  return new Set(toPermissionKeys(data));
}

export type BusinessFeatureAccess = {
  permissions: Set<TeamPermissionKey>;
  canManageTeam: boolean;
  isStaffRole: boolean;
};

export const getBusinessFeatureAccess = cache(async function getBusinessFeatureAccess(
  businessId: string,
): Promise<BusinessFeatureAccess | null> {
  const [business, staff] = await Promise.all([getMyBusiness(businessId), getMyStaffEmployee(businessId)]);
  if (!business) return null;

  // HR staff linked to this business always use team-role permissions (never editor defaults),
  // even though business_members stores them as "editor" for RLS.
  let staffPermissions: Set<TeamPermissionKey> | null = null;
  if (staff && !canEditBusiness(business.role)) {
    staffPermissions = staff.teamRoleId ? await loadRolePermissionSet(staff.teamRoleId) : new Set();
  }
  return featureAccessFor(business.role, staffPermissions);
});

/** Access rules for a member. `staffPermissions` is null when the member has no HR staff record. */
export function featureAccessFor(
  role: BusinessRole,
  staffPermissions: Set<TeamPermissionKey> | null,
): BusinessFeatureAccess {
  if (canEditBusiness(role)) {
    return { permissions: allTeamPermissions(), canManageTeam: true, isStaffRole: false };
  }
  if (staffPermissions) {
    return { permissions: staffPermissions, canManageTeam: false, isStaffRole: true };
  }
  return { permissions: editorDefaultPermissions(), canManageTeam: false, isStaffRole: false };
}

export function canAccessFeature(
  access: BusinessFeatureAccess | null | undefined,
  feature: TeamFeature,
  action: TeamAction = "view",
): boolean {
  if (!access) return false;
  return hasPermission(access.permissions, feature, action);
}

export function viewableFeatures(access: BusinessFeatureAccess | null | undefined): Set<TeamFeature> {
  const set = new Set<TeamFeature>();
  if (!access) return set;
  for (const key of access.permissions) {
    const feature = key.split(":")[0];
    if (isTeamFeature(feature) && key.endsWith(":view")) {
      set.add(feature);
    }
  }
  return set;
}

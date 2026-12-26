"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isLocale } from "@/lib/i18n/locales";
import {
  isTeamAction,
  isTeamFeature,
  permissionKey,
  type TeamPermissionKey,
} from "@/lib/team/features";
import { inferTeamRoleIcon, parseTeamRoleIcon } from "@/lib/team/role-icons";
import type { TeamMessageCode } from "@/lib/team/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function teamPath(locale: string, businessId: string, suffix = "", notice?: TeamMessageCode) {
  const base = `/${locale}/dashboard/businesses/${businessId}/team${suffix}`;
  return notice ? `${base}${base.includes("?") ? "&" : "?"}notice=${notice}` : base;
}

function text(formData: FormData, key: string, max: number): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

async function requireTeamManager(
  formData: FormData,
  action: "view" | "create" | "edit" | "delete" = "edit",
) {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const businessId = String(formData.get("businessId") ?? "");
  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "team", action);
  if (!gate.ok) {
    redirect(teamPath(locale, businessId, "", "forbidden"));
  }
  return { locale, business: gate.business };
}

function refreshTeam(locale: string, businessId: string) {
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/team`);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/hr`);
}

function missingIconColumn(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42703" || error.code === "PGRST204" || Boolean(error.message?.includes("icon"));
}

function parsePermissions(formData: FormData): TeamPermissionKey[] {
  const raw = formData.getAll("permission");
  const keys: TeamPermissionKey[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (typeof entry !== "string") continue;
    const [feature, action] = entry.split(":");
    if (!feature || !action || !isTeamFeature(feature) || !isTeamAction(action)) continue;
    const key = permissionKey(feature, action);
    if (seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
  }
  return keys;
}

async function replacePermissions(roleId: string, keys: TeamPermissionKey[]) {
  const supabase = await createServerSupabaseClient();
  const { error: delError } = await supabase.from("team_role_permissions").delete().eq("role_id", roleId);
  if (delError) throw delError;
  if (keys.length === 0) return;
  const rows = keys.map((key) => {
    const [feature, action] = key.split(":") as [string, string];
    return { role_id: roleId, feature, action };
  });
  const { error: insError } = await supabase.from("team_role_permissions").insert(rows);
  if (insError) throw insError;
}

export async function saveTeamRoleAction(formData: FormData) {
  const roleIdHint = text(formData, "roleId", 36);
  const { locale, business } = await requireTeamManager(formData, roleIdHint ? "edit" : "create");
  const roleId = roleIdHint;
  const name = text(formData, "name", 80);
  const description = text(formData, "description", 400);
  const icon = parseTeamRoleIcon(formData.get("icon")) ?? (name ? inferTeamRoleIcon(name) : "users");
  const permissions = parsePermissions(formData);

  if (!name) redirect(teamPath(locale, business.id, roleId ? `?role=${roleId}` : "?add=1", "name_required"));

  const supabase = await createServerSupabaseClient();

  if (roleId) {
    const { data: existing } = await supabase
      .from("team_roles")
      .select("id")
      .eq("id", roleId)
      .eq("business_id", business.id)
      .maybeSingle();
    if (!existing) redirect(teamPath(locale, business.id, "", "not_found"));

    const updated = await supabase
      .from("team_roles")
      .update({ name, description, icon })
      .eq("id", roleId)
      .eq("business_id", business.id);
    const error = missingIconColumn(updated.error)
      ? (
          await supabase
            .from("team_roles")
            .update({ name, description })
            .eq("id", roleId)
            .eq("business_id", business.id)
        ).error
      : updated.error;
    if (error) {
      redirect(
        teamPath(
          locale,
          business.id,
          `?role=${roleId}`,
          error.code === "23505" ? "name_taken" : "invalid",
        ),
      );
    }
    await replacePermissions(roleId, permissions);
    refreshTeam(locale, business.id);
    redirect(teamPath(locale, business.id, "", "updated"));
  }

  const { hasPlanRoom } = await import("@/modules/billing/plan-guard");
  if (!(await hasPlanRoom(business.id, "roles"))) {
    redirect(teamPath(locale, business.id, "?add=1", "plan_limit"));
  }

  const inserted = await supabase
    .from("team_roles")
    .insert({
      business_id: business.id,
      name,
      description,
      icon,
    })
    .select("id")
    .single();
  const createdResult = missingIconColumn(inserted.error)
    ? await supabase
        .from("team_roles")
        .insert({
          business_id: business.id,
          name,
          description,
        })
        .select("id")
        .single()
    : inserted;
  const created = createdResult.data;
  const error = createdResult.error;
  if (error || !created) {
    redirect(
      teamPath(locale, business.id, "?add=1", error?.code === "23505" ? "name_taken" : "invalid"),
    );
  }
  await replacePermissions(created.id, permissions);
  refreshTeam(locale, business.id);
  redirect(teamPath(locale, business.id, "", "created"));
}

export async function deleteTeamRoleAction(formData: FormData) {
  const { locale, business } = await requireTeamManager(formData, "delete");
  const roleId = text(formData, "roleId", 36);
  if (!roleId) redirect(teamPath(locale, business.id, "", "invalid"));

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("team_roles")
    .delete()
    .eq("id", roleId)
    .eq("business_id", business.id);
  if (error) redirect(teamPath(locale, business.id, "", "invalid"));

  refreshTeam(locale, business.id);
  redirect(teamPath(locale, business.id, "", "deleted"));
}

export async function assignEmployeeTeamRoleAction(formData: FormData) {
  const { locale, business } = await requireTeamManager(formData, "edit");
  const employeeId = text(formData, "employeeId", 36);
  const roleIdRaw = String(formData.get("teamRoleId") ?? "").trim();
  const roleId = roleIdRaw && roleIdRaw !== "none" ? roleIdRaw.slice(0, 36) : null;
  const returnTo = text(formData, "returnTo", 120) ?? "/employees";
  const hrBase = `/${locale}/dashboard/businesses/${business.id}/hr`;
  const suffix = employeeId && returnTo.includes(employeeId) ? `/employees/${employeeId}` : "/employees";

  if (!employeeId) redirect(`${hrBase}${suffix}?notice=invalid`);

  const supabase = await createServerSupabaseClient();
  if (roleId) {
    const { data: role } = await supabase
      .from("team_roles")
      .select("id")
      .eq("id", roleId)
      .eq("business_id", business.id)
      .maybeSingle();
    if (!role) redirect(`${hrBase}${suffix}?notice=invalid`);
  }

  const { error } = await supabase
    .from("hr_employees")
    .update({ team_role_id: roleId })
    .eq("id", employeeId)
    .eq("business_id", business.id);
  if (error) redirect(`${hrBase}${suffix}?notice=invalid`);

  refreshTeam(locale, business.id);
  revalidatePath(`${hrBase}`);
  redirect(`${hrBase}${suffix}?notice=account_updated`);
}

"use server";

import { revalidatePath } from "next/cache";

import { parseLocale } from "@/lib/auth/schemas";
import { planSelection } from "@/lib/billing/entitlements";
import { basePlanColumns, fullPlanColumns, isMissingAllowedThemesColumn, isMissingPlanCapabilityColumn, planLimitsFromRow, themePlanColumns, type PlanLimitSource } from "@/lib/billing/plan-catalog";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { syncCustomDomainEntitlement } from "@/modules/domains/entitlement";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { EnvConfigError } from "@/lib/env/error";
import { getVerifiedUser } from "@/modules/auth";
import { getMyBusiness } from "@/modules/businesses/queries";

export type BillingActionState = {
  status: "idle" | "error" | "success";
  message:
    | "requested"
    | "saved"
    | "activated"
    | "renewed"
    | "expired"
    | "canceled"
    | "plan_invalid"
    | "forbidden"
    | "not_found"
    | "unconfigured"
    | "save_failed";
};

function failed(message: BillingActionState["message"]): BillingActionState {
  return { status: "error", message };
}

function succeeded(message: BillingActionState["message"]): BillingActionState {
  return { status: "success", message };
}

function adminClient() {
  try {
    return createAdminSupabaseClient();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }
    throw error;
  }
}

export async function requestPlanAction(_state: BillingActionState, formData: FormData): Promise<BillingActionState> {
  const locale = parseLocale(formData.get("locale"));
  const businessId = String(formData.get("businessId") ?? "");
  const planCode = String(formData.get("planCode") ?? "");
  if (!locale || !businessId || !planCode) {
    return failed("plan_invalid");
  }

  const business = await getMyBusiness(businessId);
  if (!business || business.role !== "owner" || business.suspendedAt) {
    return failed(business ? "forbidden" : "not_found");
  }

  const admin = adminClient();
  if (!admin) {
    return failed("unconfigured");
  }

  const [planQuery, subscriptionResult] = await Promise.all([
    admin
      .from("subscription_plans")
      .select(themePlanColumns)
      .eq("code", planCode)
      .maybeSingle(),
    admin
      .from("subscriptions")
      .select("id, status, plan_id, current_period_start, current_period_end, requested_plan_id")
      .eq("business_id", business.id)
      .in("status", ["pending", "active", "past_due"])
      .maybeSingle(),
  ]);
  const fullPlan = planQuery.error && isMissingAllowedThemesColumn(planQuery.error)
    ? await admin.from("subscription_plans").select(fullPlanColumns).eq("code", planCode).maybeSingle()
    : planQuery;
  const planResult = fullPlan.error && isMissingPlanCapabilityColumn(fullPlan.error)
    ? await admin.from("subscription_plans").select(basePlanColumns).eq("code", planCode).maybeSingle()
    : fullPlan;
  if (planResult.error || subscriptionResult.error || !planResult.data || !subscriptionResult.data) {
    return failed("plan_invalid");
  }
  const selectedPlan = planLimitsFromRow(planResult.data as PlanLimitSource);

  const currentPlan = await admin
    .from("subscription_plans")
    .select("code, amount_cents")
    .eq("id", subscriptionResult.data.plan_id)
    .maybeSingle();
  if (currentPlan.error || !currentPlan.data) {
    return failed("save_failed");
  }

  const decision = planSelection(
    {
      status: subscriptionResult.data.status,
      planCode: currentPlan.data.code,
      amountCents: currentPlan.data.amount_cents,
      currentPeriodStart: subscriptionResult.data.current_period_start,
      currentPeriodEnd: subscriptionResult.data.current_period_end,
      requestedPlanCode: null,
    },
    selectedPlan,
    new Date(),
  );
  if (decision.kind === "unavailable") {
    return failed("plan_invalid");
  }

  if (decision.kind === "free") {
    const user = await getVerifiedUser();
    if (!user) {
      return failed("forbidden");
    }
    const canceled = await cancelAccountToFree(admin, user.id);
    if (!canceled) {
      return failed("save_failed");
    }
    await refreshOwnerMenus(admin, user.id);
    revalidatePath(`/${locale}/dashboard/billing`);
    revalidatePath(`/${locale}/dashboard`, "layout");
    return succeeded("saved");
  }

  const { error } = await admin
    .from("subscriptions")
    .update({ requested_plan_id: planResult.data.id })
    .eq("id", subscriptionResult.data.id);
  if (error) {
    return failed("save_failed");
  }

  revalidatePath(`/${locale}/dashboard/billing`);
  return succeeded("requested");
}

export async function cancelPaidPlanAction(_state: BillingActionState, formData: FormData): Promise<BillingActionState> {
  const locale = parseLocale(formData.get("locale"));
  const businessId = String(formData.get("businessId") ?? "");
  if (!locale || !businessId) {
    return failed("not_found");
  }

  const business = await getMyBusiness(businessId);
  const user = await getVerifiedUser();
  if (!user || !business || business.role !== "owner") {
    return failed(business ? "forbidden" : "not_found");
  }

  const admin = adminClient();
  if (!admin) {
    return failed("unconfigured");
  }

  const canceled = await cancelAccountToFree(admin, user.id);
  if (!canceled) {
    return failed("save_failed");
  }

  await refreshOwnerMenus(admin, user.id);
  revalidatePath(`/${locale}/dashboard/billing`);
  revalidatePath(`/${locale}/dashboard`, "layout");
  return succeeded("canceled");
}

async function refreshOwnerMenus(admin: ReturnType<typeof createAdminSupabaseClient>, ownerId: string) {
  const owned = await admin.from("businesses").select("id, slug").eq("owner_id", ownerId);
  for (const business of owned.data ?? []) {
    refreshPublicMenu(business.slug);
    await syncCustomDomainEntitlement(business.id);
  }
}

async function cancelAccountToFree(
  admin: ReturnType<typeof createAdminSupabaseClient>,
  ownerId: string,
): Promise<boolean> {
  const free = await admin.from("subscription_plans").select("id").eq("code", "free").eq("is_active", true).maybeSingle();
  const owned = await admin.from("businesses").select("id").eq("owner_id", ownerId);
  if (free.error || owned.error || !free.data) {
    return false;
  }
  const businessIds = (owned.data ?? []).map((row) => row.id);
  if (businessIds.length === 0) {
    return false;
  }

  const current = await admin
    .from("subscriptions")
    .select("id, business_id, plan_id")
    .in("business_id", businessIds)
    .in("status", ["pending", "active", "past_due"]);
  if (current.error) {
    return false;
  }
  const rows = current.data ?? [];
  const planIds = [...new Set(rows.map((row) => row.plan_id))];
  const plans = planIds.length === 0
    ? { data: [], error: null }
    : await admin.from("subscription_plans").select("id, amount_cents").in("id", planIds);
  if (plans.error) {
    return false;
  }
  const amounts = new Map((plans.data ?? []).map((plan) => [plan.id, plan.amount_cents]));
  const paid = rows.filter((row) => (amounts.get(row.plan_id) ?? 0) > 0);
  if (paid.length === 0) {
    if (rows.length === 0) {
      return true;
    }
    const cleared = await admin
      .from("subscriptions")
      .update({ requested_plan_id: null, status: "active", current_period_end: null })
      .in("id", rows.map((row) => row.id));
    return !cleared.error;
  }

  for (const row of paid) {
    const updated = await admin.from("subscriptions").update({ status: "canceled", requested_plan_id: null }).eq("id", row.id);
    if (updated.error) {
      return false;
    }
    const inserted = await admin.from("subscriptions").insert({
      business_id: row.business_id,
      plan_id: free.data.id,
      status: "active",
      current_period_start: new Date().toISOString(),
      current_period_end: null,
    });
    if (inserted.error) {
      return false;
    }
  }
  return true;
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseBusinessId } from "@/lib/businesses/ids";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { parseTaxForm, parseTvaSettingsForm } from "@/lib/orders/schema";
import { readFormLists } from "@/lib/menus/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { businessCurrency } from "@/modules/menus/queries";
import { getOrderingSettings } from "@/modules/orders/queries";

export type BusinessTaxRecord = {
  id: string;
  name: string;
  amountCents: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
};

function taxPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/tax`;
  return notice ? `${base}?notice=${notice}` : base;
}

export async function listBusinessTaxes(businessId: string): Promise<BusinessTaxRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_taxes")
    .select("id, name, amount_cents, is_active, sort_order, created_at")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    amountCents: row.amount_cents,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  }));
}

function afterChange(locale: string, businessId: string, slug: string) {
  refreshPublicMenu(slug);
  revalidatePath(taxPath(locale, businessId));
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/${locale}/menu/${slug}`);
}

/** Updates only TVA fields; every other ordering setting is untouched. */
export async function saveTvaSettingsAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "tax", "edit");
  if (!gate.ok) {
    redirect(taxPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const parsed = parseTvaSettingsForm(readFormLists(formData));
  if (!parsed.ok) {
    redirect(taxPath(locale, businessId, parsed.message));
  }

  const supabase = await createServerSupabaseClient();
  const updated = await supabase
    .from("business_ordering_settings")
    .update({
      tva_enabled: parsed.data.tvaEnabled,
      tva_rate_percent: parsed.data.tvaRatePercent,
      prices_include_tva: parsed.data.pricesIncludeTva,
    })
    .eq("business_id", businessId)
    .select("business_id");

  if (updated.error) {
    redirect(taxPath(locale, businessId, "save_failed"));
  }

  if (!updated.data?.length) {
    // No ordering settings row yet: create one with current defaults plus the TVA values.
    const current = await getOrderingSettings(businessId);
    const inserted = await supabase
      .from("business_ordering_settings")
      .insert({
        business_id: businessId,
        ordering_enabled: current.orderingEnabled,
        delivery_enabled: current.deliveryEnabled,
        dine_in_enabled: current.dineInEnabled,
        reservation_enabled: current.reservationEnabled,
        reservation_max_duration_minutes: current.reservationMaxDurationMinutes,
        delivery_fee_cents: current.deliveryFeeCents,
        free_delivery_min_cents: current.freeDeliveryMinCents,
        delivery_eta_minutes: current.deliveryEtaMinutes,
        show_ratings: current.showRatings,
        points_enabled: current.pointsEnabled,
        points_earn_mode: current.pointsEarnMode,
        points_per_currency: current.pointsPerCurrency,
        points_earn_per_currency: current.pointsEarnPerCurrency,
        tva_enabled: parsed.data.tvaEnabled,
        tva_rate_percent: parsed.data.tvaRatePercent,
        prices_include_tva: parsed.data.pricesIncludeTva,
      })
      .select("business_id");
    if (inserted.error || !inserted.data?.length) {
      redirect(taxPath(locale, businessId, "save_failed"));
    }
  }

  afterChange(locale, businessId, business.slug);
  redirect(taxPath(locale, businessId, "saved"));
}

export async function saveTaxAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const taxId = parseBusinessId(formData.get("taxId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const taxIdHint = String(formData.get("taxId") ?? "").trim();
  const gate = await requireFeaturePermission(businessId, "tax", taxIdHint ? "edit" : "create");
  if (!gate.ok) {
    redirect(taxPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const currency = await businessCurrency(businessId);
  const exponent = currencyExponent(currency) ?? 2;
  const parsed = parseTaxForm(readFormLists(formData), exponent);
  if (!parsed.ok) {
    redirect(taxPath(locale, businessId, parsed.message));
  }

  const supabase = await createServerSupabaseClient();

  if (taxId) {
    const { error } = await supabase
      .from("business_taxes")
      .update({
        name: parsed.data.name,
        amount_cents: parsed.data.amountCents,
        is_active: parsed.data.isActive,
      })
      .eq("id", taxId)
      .eq("business_id", businessId);

    if (error) {
      redirect(taxPath(locale, businessId, "save_failed"));
    }

    afterChange(locale, businessId, business.slug);
    redirect(taxPath(locale, businessId, "saved"));
  }

  const last = await supabase
    .from("business_taxes")
    .select("sort_order")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const sortOrder = (last.data?.sort_order ?? -1) + 1;

  const { error } = await supabase.from("business_taxes").insert({
    business_id: businessId,
    name: parsed.data.name,
    amount_cents: parsed.data.amountCents,
    is_active: parsed.data.isActive,
    sort_order: sortOrder,
  });

  if (error) {
    redirect(taxPath(locale, businessId, "save_failed"));
  }

  afterChange(locale, businessId, business.slug);
  redirect(taxPath(locale, businessId, "saved"));
}

export async function toggleTaxAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const taxId = parseBusinessId(formData.get("taxId"));
  const nextActive = formData.get("isActive") === "true";
  if (!isLocale(locale) || !businessId || !taxId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "tax", "edit");
  if (!gate.ok) {
    redirect(taxPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("business_taxes")
    .update({ is_active: nextActive })
    .eq("id", taxId)
    .eq("business_id", businessId);

  if (error) {
    redirect(taxPath(locale, businessId, "save_failed"));
  }

  afterChange(locale, businessId, business.slug);
  redirect(taxPath(locale, businessId, "saved"));
}

export async function deleteTaxAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const taxId = parseBusinessId(formData.get("taxId"));
  if (!isLocale(locale) || !businessId || !taxId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "tax", "delete");
  if (!gate.ok) {
    redirect(taxPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("business_taxes")
    .delete()
    .eq("id", taxId)
    .eq("business_id", businessId);

  if (error) {
    redirect(taxPath(locale, businessId, "save_failed"));
  }

  afterChange(locale, businessId, business.slug);
  redirect(taxPath(locale, businessId, "saved"));
}

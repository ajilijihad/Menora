"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseBusinessId } from "@/lib/businesses/ids";
import { isLocale } from "@/lib/i18n/locales";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { readFormLists } from "@/lib/menus/schema";
import { parseReservationSettingsForm } from "@/lib/orders/schema";
import {
  makeReservationPublicCode,
  parsePlaceReservationPayload,
  parseReservationStatus,
  type ReservationMessageCode,
} from "@/lib/reservations/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isCustomerAccount } from "@/lib/auth/account-kind";
import { getVerifiedUser, getOwnProfile } from "@/modules/auth";
import { getPublishedMenu } from "@/modules/menus/public-query";
import { getOrderingSettings } from "@/modules/orders/queries";
import { listReservedTableIdsAt } from "@/modules/reservations/queries";

function reservationsPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/reservations`;
  return notice ? `${base}?notice=${notice}` : base;
}

export type PlaceReservationResult =
  | { ok: true; reservationId: string; publicCode: string }
  | { ok: false; message: ReservationMessageCode };

export type UpdateReservationResult =
  | { ok: true }
  | { ok: false; message: ReservationMessageCode };

export async function getReservedTableIdsAction(input: {
  businessId: string;
  reservedAt: string;
  durationMinutes?: number;
}): Promise<string[]> {
  const businessId = parseBusinessId(input.businessId);
  if (!businessId) return [];
  return listReservedTableIdsAt(businessId, input.reservedAt, input.durationMinutes ?? 120);
}

export async function saveReservationSettingsAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "reservations", "edit");
  if (!gate.ok) {
    redirect(reservationsPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const parsed = parseReservationSettingsForm(readFormLists(formData));
  if (!parsed.ok) {
    redirect(reservationsPath(locale, businessId, "invalid"));
  }

  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(businessId);
  const current = await getOrderingSettings(businessId);
  const supabase = await createServerSupabaseClient();
  const payload = {
    business_id: businessId,
    ordering_enabled: current.orderingEnabled,
    delivery_enabled: current.deliveryEnabled,
    dine_in_enabled: current.dineInEnabled,
    reservation_enabled: plan.featureReservations && parsed.data.reservationEnabled,
    reservation_max_duration_minutes: parsed.data.reservationMaxDurationMinutes,
    delivery_fee_cents: current.deliveryFeeCents,
    free_delivery_min_cents: current.freeDeliveryMinCents,
    delivery_eta_minutes: current.deliveryEtaMinutes,
    show_ratings: current.showRatings,
  };

  const updated = await supabase
    .from("business_ordering_settings")
    .update({
      reservation_enabled: payload.reservation_enabled,
      reservation_max_duration_minutes: payload.reservation_max_duration_minutes,
    })
    .eq("business_id", businessId)
    .select("business_id");

  if (updated.error) {
    redirect(reservationsPath(locale, businessId, "save_failed"));
  }

  if (!updated.data?.length) {
    const inserted = await supabase.from("business_ordering_settings").insert(payload).select("business_id");
    if (inserted.error || !inserted.data?.length) {
      redirect(reservationsPath(locale, businessId, "save_failed"));
    }
  }

  refreshPublicMenu(business.slug);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/reservations`);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/orders`);
  revalidatePath(`/${locale}/menu/${business.slug}`);
  redirect(reservationsPath(locale, businessId, "saved"));
}

export async function placeReservationAction(payload: unknown): Promise<PlaceReservationResult> {
  const user = await getVerifiedUser();
  if (!user) {
    return { ok: false, message: "auth_required" };
  }

  const profile = await getOwnProfile();
  if (!isCustomerAccount(profile?.account_kind)) {
    return { ok: false, message: "auth_required" };
  }

  const parsed = parsePlaceReservationPayload(payload);
  if (!parsed.ok) {
    return parsed;
  }

  const menuResult = await getPublishedMenu(parsed.data.slug);
  if (menuResult.status !== "ready" || menuResult.menu.businessId !== parsed.data.businessId) {
    return { ok: false, message: "not_found" };
  }
  const { loadBusinessEntitlement, hasPlanRoom } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(parsed.data.businessId);
  if (!plan.featureReservations || !menuResult.menu.ordering.reservationEnabled) {
    return { ok: false, message: "reservation_disabled" };
  }
  if (!(await hasPlanRoom(parsed.data.businessId, "reservations"))) {
    return { ok: false, message: "plan_limit" };
  }
  if (parsed.data.durationMinutes > menuResult.menu.ordering.reservationMaxDurationMinutes) {
    return { ok: false, message: "duration_invalid" };
  }

  const supabase = await createServerSupabaseClient();
  const readiness = await supabase.rpc("reservation_table_ready", {
    target_table_id: parsed.data.tableId,
    target_business_id: parsed.data.businessId,
    target_party_size: parsed.data.partySize,
    target_reserved_at: parsed.data.reservedAt,
    target_duration_minutes: parsed.data.durationMinutes,
  });
  const ready = readiness.data?.[0];
  if (readiness.error || !ready?.ok || !ready.table_label) {
    return { ok: false, message: "table_unavailable" };
  }

  let publicCode = makeReservationPublicCode();
  let reservationId: string | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inserted = await supabase
      .from("menu_reservations")
      .insert({
        business_id: parsed.data.businessId,
        customer_user_id: user.id,
        public_code: publicCode,
        guest_name: parsed.data.guestName || profile?.full_name?.slice(0, 120) || "Guest",
        guest_phone: parsed.data.guestPhone,
        party_size: parsed.data.partySize,
        reserved_at: parsed.data.reservedAt,
        duration_minutes: parsed.data.durationMinutes,
        status: "pending",
        customer_note: parsed.data.customerNote,
        table_id: parsed.data.tableId,
        table_label: ready.table_label,
      })
      .select("id")
      .maybeSingle();

    if (!inserted.error && inserted.data?.id) {
      reservationId = inserted.data.id;
      break;
    }
    if (inserted.error?.code === "23505") {
      publicCode = makeReservationPublicCode();
      continue;
    }
    console.error("placeReservationAction insert failed", inserted.error);
    return { ok: false, message: "save_failed" };
  }

  if (!reservationId) {
    return { ok: false, message: "save_failed" };
  }

  revalidatePath(`/en/dashboard/businesses/${parsed.data.businessId}/reservations`);
  revalidatePath(`/ar/dashboard/businesses/${parsed.data.businessId}/reservations`);
  revalidatePath(`/fr/dashboard/businesses/${parsed.data.businessId}/reservations`);
  revalidatePath(`/en/account/reservations`);
  revalidatePath(`/ar/account/reservations`);
  revalidatePath(`/fr/account/reservations`);
  return { ok: true, reservationId, publicCode };
}

export async function updateReservationStatusAction(input: {
  businessId: string;
  reservationId: string;
  status: string;
}): Promise<UpdateReservationResult> {
  const businessId = parseBusinessId(input.businessId);
  const reservationId = parseBusinessId(input.reservationId);
  const status = parseReservationStatus(input.status);
  if (!businessId || !reservationId || !status) {
    return { ok: false, message: "invalid" };
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "reservations", "edit");
  if (!gate.ok) {
    return { ok: false, message: "forbidden" };
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("menu_reservations")
    .update({ status })
    .eq("id", reservationId)
    .eq("business_id", businessId);

  if (error) {
    console.error("updateReservationStatusAction failed", error);
    return { ok: false, message: "save_failed" };
  }

  revalidatePath(`/en/dashboard/businesses/${businessId}/reservations`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/reservations`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/reservations`);
  revalidatePath(`/en/dashboard/businesses/${businessId}/tables`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/tables`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/tables`);
  revalidatePath(`/en/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/en/account/reservations`);
  revalidatePath(`/ar/account/reservations`);
  revalidatePath(`/fr/account/reservations`);
  return { ok: true };
}

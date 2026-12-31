"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseBusinessId } from "@/lib/businesses/ids";
import { isLocale } from "@/lib/i18n/locales";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { isReviewTagId } from "@/lib/reviews/tags";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getVerifiedUser, getOwnProfile } from "@/modules/auth";
import { getCustomerOrder, getOrderingSettings } from "@/modules/orders/queries";

const minBodyLength = 6;

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function reviewsPath(locale: string, notice?: string) {
  const base = `/${locale}/account/orders`;
  return notice ? `${base}?notice=${notice}` : base;
}

export async function submitOrderReviewAction(formData: FormData): Promise<void> {
  const locale = text(formData.get("locale")) || "en";
  const orderId = parseBusinessId(formData.get("orderId"));
  const ratingRaw = Number(text(formData.get("rating")));
  const body = text(formData.get("body"));
  const isAnonymous =
    formData.get("anonymous") === "on"
    || formData.get("anonymous") === "true"
    || formData.get("anonymous") === "1";

  if (!isLocale(locale) || !orderId) {
    redirect(`/${locale || "en"}/account/orders`);
  }

  const user = await getVerifiedUser();
  if (!user) {
    redirect(
      `/${locale}/account/login?next=${encodeURIComponent(`/${locale}/account/orders/${orderId}/rate`)}`,
    );
  }

  if (!Number.isInteger(ratingRaw) || ratingRaw < 1 || ratingRaw > 5) {
    redirect(`/${locale}/account/orders/${orderId}/rate?notice=rating_invalid`);
  }

  if (body.length > 0 && body.length < minBodyLength) {
    redirect(`/${locale}/account/orders/${orderId}/rate?notice=body_short`);
  }

  const order = await getCustomerOrder(orderId);
  if (!order || order.customerUserId !== user.id) {
    redirect(reviewsPath(locale, "not_found"));
  }
  if (order.status !== "completed") {
    redirect(`/${locale}/account/orders/${orderId}/rate?notice=order_not_completed`);
  }
  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(order.businessId);
  if (!plan.featureReviews) {
    redirect(`/${locale}/account/orders/${orderId}/rate?notice=forbidden`);
  }

  const tags = formData
    .getAll("tags")
    .map((entry) => String(entry))
    .filter(isReviewTagId)
    .slice(0, 12);

  const itemSentiments = new Map<string, "like" | "dislike">();
  for (const entry of formData.getAll("itemSentiment")) {
    const [itemId, sentiment] = String(entry).split(":");
    if (!itemId || (sentiment !== "like" && sentiment !== "dislike")) {
      continue;
    }
    itemSentiments.set(itemId, sentiment);
  }

  const profile = await getOwnProfile();
  const displayName = isAnonymous
    ? null
    : (profile?.full_name?.trim() || user.email?.split("@")[0] || "Customer").slice(0, 120);

  const supabase = await createServerSupabaseClient();
  const inserted = await supabase
    .from("menu_order_reviews")
    .insert({
      business_id: order.businessId,
      order_id: order.id,
      customer_user_id: user.id,
      rating: ratingRaw,
      body: body.length > 0 ? body.slice(0, 2000) : null,
      tags,
      is_anonymous: isAnonymous,
      is_visible: false,
      display_name: displayName,
    })
    .select("id")
    .maybeSingle();

  if (inserted.error) {
    if (inserted.error.code === "23505") {
      redirect(`/${locale}/account/orders/${orderId}/rate?notice=already_reviewed`);
    }
    redirect(`/${locale}/account/orders/${orderId}/rate?notice=save_failed`);
  }

  const reviewId = inserted.data?.id;
  if (!reviewId) {
    redirect(`/${locale}/account/orders/${orderId}/rate?notice=save_failed`);
  }

  const itemRows = order.items
    .filter((item) => itemSentiments.has(item.id))
    .map((item) => ({
      review_id: reviewId,
      order_item_id: item.id,
      product_id: item.productId,
      product_name: (locale === "ar" && item.nameAr ? item.nameAr : locale === "fr" && item.nameFr ? item.nameFr : item.name).slice(0, 200),
      sentiment: itemSentiments.get(item.id)!,
    }));

  if (itemRows.length > 0) {
    const itemsInsert = await supabase.from("menu_order_review_items").insert(itemRows);
    if (itemsInsert.error) {
      redirect(`/${locale}/account/orders/${orderId}/rate?notice=save_failed`);
    }
  }

  if (order.businessSlug) {
    revalidatePath(`/${locale}/dashboard/businesses/${order.businessId}/reviews`);
  }
  revalidatePath(`/${locale}/account/orders`);
  redirect(`/${locale}/account/orders/${orderId}/rate?notice=saved`);
}

function dashboardReviewsPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/reviews`;
  return notice ? `${base}?notice=${notice}` : base;
}

export async function setReviewVisibilityAction(formData: FormData): Promise<void> {
  const locale = text(formData.get("locale")) || "en";
  const businessId = parseBusinessId(formData.get("businessId"));
  const reviewId = parseBusinessId(formData.get("reviewId"));
  const visible =
    formData.get("visible") === "on"
    || formData.get("visible") === "true"
    || formData.get("visible") === "1";

  if (!isLocale(locale) || !businessId || !reviewId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "reviews", "edit");
  if (!gate.ok) {
    redirect(dashboardReviewsPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const updated = await supabase
    .from("menu_order_reviews")
    .update({ is_visible: visible })
    .eq("id", reviewId)
    .eq("business_id", businessId)
    .select("id")
    .maybeSingle();

  if (updated.error || !updated.data) {
    redirect(dashboardReviewsPath(locale, businessId, "save_failed"));
  }

  refreshPublicMenu(business.slug);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/reviews`);
  revalidatePath(`/${locale}/menu/${business.slug}`);
  revalidatePath(`/${locale}/menu/${business.slug}/reviews`);
  redirect(dashboardReviewsPath(locale, businessId, visible ? "shown" : "hidden"));
}

export async function saveShowRatingsAction(formData: FormData): Promise<void> {
  const locale = text(formData.get("locale")) || "en";
  const businessId = parseBusinessId(formData.get("businessId"));
  const showRatings =
    formData.get("showRatings") === "on"
    || formData.get("showRatings") === "true"
    || formData.get("showRatings") === "1";

  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "reviews", "edit");
  if (!gate.ok) {
    redirect(dashboardReviewsPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const current = await getOrderingSettings(businessId);
  const supabase = await createServerSupabaseClient();
  const payload = {
    business_id: businessId,
    ordering_enabled: current.orderingEnabled,
    delivery_enabled: current.deliveryEnabled,
    dine_in_enabled: current.dineInEnabled,
    reservation_enabled: current.reservationEnabled,
    reservation_max_duration_minutes: current.reservationMaxDurationMinutes,
    delivery_fee_cents: current.deliveryFeeCents,
    free_delivery_min_cents: current.freeDeliveryMinCents,
    delivery_eta_minutes: current.deliveryEtaMinutes,
    show_ratings: showRatings,
  };

  const updated = await supabase
    .from("business_ordering_settings")
    .update({ show_ratings: showRatings })
    .eq("business_id", businessId)
    .select("business_id");

  if (updated.error) {
    redirect(dashboardReviewsPath(locale, businessId, "save_failed"));
  }

  if (!updated.data?.length) {
    const inserted = await supabase.from("business_ordering_settings").insert(payload).select("business_id");
    if (inserted.error || !inserted.data?.length) {
      redirect(dashboardReviewsPath(locale, businessId, "save_failed"));
    }
  }

  refreshPublicMenu(business.slug);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/reviews`);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/orders`);
  revalidatePath(`/${locale}/menu/${business.slug}`);
  revalidatePath(`/${locale}/menu/${business.slug}/reviews`);
  redirect(dashboardReviewsPath(locale, businessId, showRatings ? "ratings_on" : "ratings_off"));
}

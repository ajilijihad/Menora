import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { publicMenuTag } from "@/lib/menus/public-menu";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/modules/auth";
import { getMyBusiness } from "@/modules/businesses/queries";
import { throwQueryError } from "@/lib/supabase/query-error";

export type PublicRatingSummary = {
  showRatings: boolean;
  averageRating: number | null;
  reviewCount: number;
};

export type PublicReviewRecord = {
  id: string;
  rating: number;
  body: string | null;
  tags: string[];
  isAnonymous: boolean;
  displayName: string | null;
  createdAt: string;
  likedItems: string[];
};

export type DashboardReviewRecord = PublicReviewRecord & {
  customerUserId: string;
  orderId: string;
  orderCode: string | null;
  isVisible: boolean;
};

export async function getPublishedRatingSummary(
  businessId: string,
  slug: string,
): Promise<PublicRatingSummary> {
  return readPublishedRatingSummary(businessId, slug);
}

async function readPublishedRatingSummary(
  businessId: string,
  slug: string,
): Promise<PublicRatingSummary> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_business_rating_summary", {
    target_business_id: businessId,
  });

  if (error) {
    throwQueryError(error);
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { showRatings: false, averageRating: null, reviewCount: 0 };
  }

  const count = Number(row.review_count ?? 0);
  const average =
    row.average_rating === null || row.average_rating === undefined
      ? null
      : Number(row.average_rating);

  return {
    showRatings: row.show_ratings !== false,
    averageRating:
      average !== null && Number.isFinite(average) && count > 0 ? average : null,
    reviewCount: Number.isFinite(count) ? count : 0,
  };
}

export async function listPublishedReviews(
  businessId: string,
  slug: string,
  limit = 40,
): Promise<PublicReviewRecord[]> {
  return readPublishedReviews(businessId, slug, limit);
}

async function readPublishedReviews(
  businessId: string,
  slug: string,
  limit: number,
): Promise<PublicReviewRecord[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_business_reviews", {
    target_business_id: businessId,
    result_limit: limit,
    result_offset: 0,
  });

  if (error) {
    throwQueryError(error);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    rating: row.rating,
    body: row.body,
    tags: Array.isArray(row.tags) ? row.tags : [],
    isAnonymous: row.is_anonymous,
    displayName: row.display_name,
    createdAt: row.created_at,
    likedItems: Array.isArray(row.liked_items) ? row.liked_items : [],
  }));
}

export async function listBusinessReviews(
  businessId: string,
  limit = 80,
): Promise<DashboardReviewRecord[]> {
  const business = await getMyBusiness(businessId);
  if (!business || business.suspendedAt) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_order_reviews")
    .select(
      "id, order_id, customer_user_id, rating, body, tags, is_anonymous, is_visible, display_name, created_at, menu_orders(public_code), menu_order_review_items(product_name, sentiment)",
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throwQueryError(error);
  }

  return (data ?? []).map((row) => {
    const order = Array.isArray(row.menu_orders) ? row.menu_orders[0] : row.menu_orders;
    const items = Array.isArray(row.menu_order_review_items)
      ? row.menu_order_review_items
      : [];
    return {
      id: row.id,
      orderId: row.order_id,
      customerUserId: row.customer_user_id,
      rating: row.rating,
      body: row.body,
      tags: Array.isArray(row.tags) ? row.tags : [],
      isAnonymous: row.is_anonymous,
      isVisible: row.is_visible === true,
      displayName: row.is_anonymous ? null : row.display_name,
      createdAt: row.created_at,
      likedItems: items
        .filter((item) => item.sentiment === "like")
        .map((item) => item.product_name),
      orderCode: order?.public_code ?? null,
    };
  });
}

export async function getCustomerReviewForOrder(
  orderId: string,
): Promise<{ id: string } | null> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_order_reviews")
    .select("id")
    .eq("order_id", orderId)
    .eq("customer_user_id", user.id)
    .maybeSingle();

  if (error) {
    throwQueryError(error);
  }

  return data ? { id: data.id } : null;
}

export async function listCustomerReviewedOrderIds(
  orderIds: string[],
): Promise<Set<string>> {
  const user = await getAuthenticatedUser();
  if (!user || orderIds.length === 0) {
    return new Set();
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_order_reviews")
    .select("order_id")
    .eq("customer_user_id", user.id)
    .in("order_id", orderIds);

  if (error) {
    throwQueryError(error);
  }

  return new Set((data ?? []).map((row) => row.order_id));
}

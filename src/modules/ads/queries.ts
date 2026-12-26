import "server-only";

import type { AdPlacement } from "@/lib/menus/public-menu";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { throwQueryError } from "@/lib/supabase/query-error";

export type BusinessAdRecord = {
  id: string;
  businessId: string;
  imagePath: string;
  linkUrl: string | null;
  placement: AdPlacement;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function listBusinessAds(businessId: string): Promise<BusinessAdRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_ads")
    .select("id, business_id, image_path, link_url, placement, sort_order, is_active, created_at, updated_at")
    .eq("business_id", businessId)
    .order("placement", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throwQueryError(error);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    businessId: row.business_id,
    imagePath: row.image_path,
    linkUrl: row.link_url,
    placement: row.placement === "intro" ? "intro" : "banner",
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

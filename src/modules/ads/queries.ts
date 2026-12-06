import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type BusinessAdRecord = {
  id: string;
  businessId: string;
  imagePath: string;
  linkUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function listBusinessAds(businessId: string): Promise<BusinessAdRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_ads")
    .select("id, business_id, image_path, link_url, sort_order, is_active, created_at, updated_at")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    businessId: row.business_id,
    imagePath: row.image_path,
    linkUrl: row.link_url,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

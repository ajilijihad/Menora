"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  buildMediaPath,
  imageExtension,
  isSafeMediaPath,
  maxImageBytes,
} from "@/lib/businesses/media";
import { isLocale } from "@/lib/i18n/locales";
import type { AdPlacement } from "@/lib/menus/public-menu";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const mediaBucket = "business-media";
const MAX_BANNERS = 8;
const MAX_INTROS = 3;

export type AdMessageCode =
  | "saved"
  | "deleted"
  | "image_type"
  | "image_too_large"
  | "image_failed"
  | "link_invalid"
  | "limit_reached"
  | "forbidden"
  | "not_found"
  | "save_failed";

function adsPath(locale: string, businessId: string, notice?: AdMessageCode) {
  const base = `/${locale}/dashboard/businesses/${businessId}/ads`;
  return notice ? `${base}?notice=${notice}` : base;
}

function parsePlacement(raw: FormDataEntryValue | null): AdPlacement {
  return raw === "intro" ? "intro" : "banner";
}

function parseLink(raw: FormDataEntryValue | null): { ok: true; value: string | null } | { ok: false } {
  if (typeof raw !== "string") {
    return { ok: true, value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }
  if (!/^https:\/\//i.test(trimmed) || trimmed.length > 500) {
    return { ok: false };
  }
  return { ok: true, value: trimmed };
}

async function refreshMenuForBusiness(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("businesses").select("slug").eq("id", businessId).maybeSingle();
  if (data?.slug) {
    refreshPublicMenu(data.slug);
  }
}

export async function createAdAction(formData: FormData) {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const businessId = String(formData.get("businessId") ?? "");
  const placement = parsePlacement(formData.get("placement"));
  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "ads", "create");
  if (!gate.ok) {
    redirect(adsPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const link = parseLink(formData.get("linkUrl"));
  if (!link.ok) {
    redirect(adsPath(locale, business.id, "link_invalid"));
  }

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    redirect(adsPath(locale, business.id, "image_failed"));
  }
  if (file.size > maxImageBytes) {
    redirect(adsPath(locale, business.id, "image_too_large"));
  }
  const extension = imageExtension(file.type);
  if (!extension) {
    redirect(adsPath(locale, business.id, "image_type"));
  }

  const supabase = await createServerSupabaseClient();
  const maxAllowed = placement === "intro" ? MAX_INTROS : MAX_BANNERS;
  const { count } = await supabase
    .from("business_ads")
    .select("id", { count: "exact", head: true })
    .eq("business_id", business.id)
    .eq("placement", placement);
  if ((count ?? 0) >= maxAllowed) {
    redirect(adsPath(locale, business.id, "limit_reached"));
  }

  const path = buildMediaPath(business.id, "ad", extension, crypto.randomUUID());
  if (!isSafeMediaPath(business.id, path, "ad")) {
    redirect(adsPath(locale, business.id, "image_failed"));
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > maxImageBytes) {
    redirect(adsPath(locale, business.id, bytes.byteLength > maxImageBytes ? "image_too_large" : "image_failed"));
  }

  const { error: uploadError } = await supabase.storage.from(mediaBucket).upload(path, new Blob([bytes], { type: file.type }), {
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) {
    console.error(`ad upload failed: ${uploadError.message}`);
    redirect(adsPath(locale, business.id, "image_failed"));
  }

  const { data: existing } = await supabase
    .from("business_ads")
    .select("sort_order")
    .eq("business_id", business.id)
    .eq("placement", placement)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("business_ads").insert({
    business_id: business.id,
    image_path: path,
    link_url: link.value,
    placement,
    sort_order: (existing?.sort_order ?? -1) + 1,
    is_active: true,
  });

  if (error) {
    console.error(`ad insert failed: ${error.message}`);
    await supabase.storage.from(mediaBucket).remove([path]);
    redirect(adsPath(locale, business.id, error.message.includes("limit") ? "limit_reached" : "save_failed"));
  }

  await refreshMenuForBusiness(business.id);
  revalidatePath(`/${locale}/dashboard/businesses/${business.id}/ads`);
  redirect(adsPath(locale, business.id, "saved"));
}

export async function toggleAdAction(formData: FormData) {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const businessId = String(formData.get("businessId") ?? "");
  const adId = String(formData.get("adId") ?? "");
  const nextActive = formData.get("isActive") === "true";

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "ads", "edit");
  if (!gate.ok) {
    redirect(adsPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("business_ads")
    .update({ is_active: nextActive })
    .eq("id", adId)
    .eq("business_id", business.id);

  if (error) {
    redirect(adsPath(locale, business.id, "save_failed"));
  }

  await refreshMenuForBusiness(business.id);
  revalidatePath(`/${locale}/dashboard/businesses/${business.id}/ads`);
  redirect(adsPath(locale, business.id, "saved"));
}

export async function deleteAdAction(formData: FormData) {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const businessId = String(formData.get("businessId") ?? "");
  const adId = String(formData.get("adId") ?? "");

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "ads", "delete");
  if (!gate.ok) {
    redirect(adsPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const { data: existing, error: loadError } = await supabase
    .from("business_ads")
    .select("id, image_path")
    .eq("id", adId)
    .eq("business_id", business.id)
    .maybeSingle();

  if (loadError || !existing) {
    redirect(adsPath(locale, business.id, "not_found"));
  }

  const { error } = await supabase
    .from("business_ads")
    .delete()
    .eq("id", adId)
    .eq("business_id", business.id);

  if (error) {
    redirect(adsPath(locale, business.id, "save_failed"));
  }

  if (isSafeMediaPath(business.id, existing.image_path, "ad")) {
    await supabase.storage.from(mediaBucket).remove([existing.image_path]);
  }

  await refreshMenuForBusiness(business.id);
  revalidatePath(`/${locale}/dashboard/businesses/${business.id}/ads`);
  redirect(adsPath(locale, business.id, "deleted"));
}

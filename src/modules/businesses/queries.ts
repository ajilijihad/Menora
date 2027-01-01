import "server-only";

import { cache } from "react";

import { getAuthenticatedUser } from "@/modules/auth";
import { isBusinessRole, type BusinessRole } from "@/lib/businesses/access";
import { parseBusinessId } from "@/lib/businesses/ids";
import type { BusinessRecord } from "@/lib/businesses/record";
import {
  businessTypes,
  parseOpeningHours,
  parseSocialLinks,
  parseWhatsApp,
  type BusinessType,
} from "@/lib/businesses/schema";
import { defaultBrandColor, parseBrandColor } from "@/lib/businesses/brand-color";
import { normalizeEnabledLanguages } from "@/lib/i18n/locales";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { throwQueryError } from "@/lib/supabase/query-error";

const businessColumns =
  "id, name, slug, business_type, description, phone, address, map_url, opening_hours, social_links, default_language, time_zone, logo_path, cover_path, status, is_published, suspended_at";
const businessColumnsWithArabic = `${businessColumns}, name_ar, description_ar`;
const businessColumnsWithWhatsApp = `${businessColumnsWithArabic}, whatsapp`;
const businessColumnsWithColor = `${businessColumnsWithWhatsApp}, dashboard_color`;
const businessColumnsWithFrench = `${businessColumnsWithColor}, name_fr, description_fr`;
const businessColumnsWithMenuLanguages = `${businessColumnsWithFrench}, enabled_languages`;

type BusinessRow = {
  id: string;
  name: string;
  name_ar?: string | null;
  name_fr?: string | null;
  slug: string;
  business_type: string;
  description: string | null;
  description_ar?: string | null;
  description_fr?: string | null;
  phone: string | null;
  whatsapp?: string | null;
  address: string | null;
  map_url: string | null;
  opening_hours: unknown;
  social_links: unknown;
  default_language: string;
  enabled_languages?: string[] | null;
  time_zone: string;
  logo_path: string | null;
  cover_path: string | null;
  status: string;
  is_published: boolean;
  suspended_at?: string | null;
  dashboard_color?: string | null;
};

function oneBusiness(value: BusinessRow | BusinessRow[] | null): BusinessRow | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function businessType(value: string): BusinessType {
  return businessTypes.find((type) => type === value) ?? "other";
}

function businessStatus(value: string): BusinessRecord["status"] {
  if (value === "active" || value === "archived" || value === "draft") {
    return value;
  }

  return "draft";
}

function toRecord(role: BusinessRole, row: BusinessRow): BusinessRecord {
  return {
    id: row.id,
    role,
    name: row.name,
    nameAr: optionalProfileText(row.name_ar),
    nameFr: optionalProfileText(row.name_fr),
    slug: row.slug,
    businessType: businessType(row.business_type),
    description: row.description,
    descriptionAr: optionalProfileText(row.description_ar),
    descriptionFr: optionalProfileText(row.description_fr),
    phone: row.phone,
    whatsapp: parseWhatsApp(row.whatsapp),
    address: row.address,
    mapUrl: row.map_url,
    openingHours: parseOpeningHours(row.opening_hours),
    socialLinks: parseSocialLinks(row.social_links),
    defaultLanguage: row.default_language === "ar" || row.default_language === "fr" ? row.default_language : "en",
    enabledLanguages: normalizeEnabledLanguages(
      row.enabled_languages,
      row.default_language === "ar" || row.default_language === "fr" ? row.default_language : "en",
    ),
    timeZone: row.time_zone,
    logoPath: row.logo_path,
    coverPath: row.cover_path,
    status: businessStatus(row.status),
    isPublished: row.is_published,
    suspendedAt: row.suspended_at ?? null,
    dashboardColor: parseBrandColor(row.dashboard_color) ?? defaultBrandColor,
  };
}

function missingColumn(error: { message?: string; code?: string } | null, column: string): boolean {
  return (error?.message ?? "").includes(column);
}

function missingDashboardColor(error: { message?: string; code?: string } | null): boolean {
  return missingColumn(error, "dashboard_color");
}

function missingWhatsApp(error: { message?: string; code?: string } | null): boolean {
  return missingColumn(error, "whatsapp");
}

function missingArabic(error: { message?: string; code?: string } | null): boolean {
  return missingColumn(error, "name_ar") || missingColumn(error, "description_ar");
}

function missingFrench(error: { message?: string; code?: string } | null): boolean {
  return missingColumn(error, "name_fr") || missingColumn(error, "description_fr");
}

function missingMenuLanguages(error: { message?: string; code?: string } | null): boolean {
  return missingColumn(error, "enabled_languages");
}

function missingSuspendedAt(error: { message?: string; code?: string } | null): boolean {
  return missingColumn(error, "suspended_at");
}

function optionalProfileText(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

function omitColumns(columns: string, names: string[]): string {
  const drop = new Set(names);
  return columns
    .split(",")
    .map((column) => column.trim())
    .filter((column) => column.length > 0 && !drop.has(column))
    .join(", ");
}

function shouldRetryBusinessColumns(error: { message?: string; code?: string } | null): boolean {
  return (
    missingMenuLanguages(error)
    || missingFrench(error)
    || missingArabic(error)
    || missingDashboardColor(error)
    || missingWhatsApp(error)
    || missingSuspendedAt(error)
  );
}

function columnsWithoutMissing(columns: string, error: { message?: string; code?: string } | null): string | null {
  if (missingSuspendedAt(error) && columns.includes("suspended_at")) {
    return omitColumns(columns, ["suspended_at"]);
  }
  if (missingDashboardColor(error) && columns.includes("dashboard_color")) {
    return omitColumns(columns, ["dashboard_color"]);
  }
  if (missingMenuLanguages(error) && columns.includes("enabled_languages")) {
    return omitColumns(columns, ["enabled_languages"]);
  }
  if (missingFrench(error) && (columns.includes("name_fr") || columns.includes("description_fr"))) {
    return omitColumns(columns, ["name_fr", "description_fr"]);
  }
  if (missingWhatsApp(error) && columns.includes("whatsapp")) {
    return omitColumns(columns, ["whatsapp"]);
  }
  if (missingArabic(error) && (columns.includes("name_ar") || columns.includes("description_ar"))) {
    return omitColumns(columns, ["name_ar", "description_ar"]);
  }
  return null;
}

type MemberBusinessQuery = {
  data: unknown;
  error: { message?: string; code?: string } | null;
};

async function loadMemberBusinesses(
  userId: string,
  businessId?: string,
): Promise<MemberBusinessQuery> {
  const supabase = await createServerSupabaseClient();
  let last: MemberBusinessQuery = { data: null, error: null };
  let columns = businessColumnsWithMenuLanguages;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const query = supabase
      .from("business_members")
      .select(`role, businesses(${columns})`)
      .eq("user_id", userId);
    last = businessId
      ? await query.eq("business_id", businessId).maybeSingle()
      : await query.order("created_at", { ascending: true });
    if (!last.error || !shouldRetryBusinessColumns(last.error)) {
      return last;
    }

    const nextColumns = columnsWithoutMissing(columns, last.error);
    if (!nextColumns || nextColumns === columns) {
      return last;
    }
    columns = nextColumns;
  }

  return last;
}

export const listMyBusinesses = cache(async function listMyBusinesses(): Promise<BusinessRecord[]> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return [];
  }

  const { data, error } = await loadMemberBusinesses(user.id);

  if (error) {
    throwQueryError(error);
  }

  const businesses: BusinessRecord[] = [];
  for (const member of (data as { role: string; businesses: unknown }[] | null) ?? []) {
    const row = oneBusiness(member.businesses as BusinessRow | BusinessRow[] | null);
    if (!row || !isBusinessRole(member.role)) {
      continue;
    }

    businesses.push(toRecord(member.role, row));
  }

  return businesses;
});

export type BusinessCardStats = {
  users: number | null;
  scans: number | null;
  categories: number | null;
  products: number | null;
};

const emptyCardStats: BusinessCardStats = { users: null, scans: null, categories: null, products: null };

async function exactCount(
  query: PromiseLike<{ count: number | null; error: { message: string } | null }>,
): Promise<number | null> {
  try {
    const result = await query;
    if (result.error) {
      return null;
    }
    return result.count ?? 0;
  } catch {
    return null;
  }
}

export async function loadBusinessCardStats(businessIds: string[]): Promise<Map<string, BusinessCardStats>> {
  const stats = new Map<string, BusinessCardStats>();
  for (const id of businessIds) {
    stats.set(id, emptyCardStats);
  }
  if (businessIds.length === 0) {
    return stats;
  }

  const supabase = await createServerSupabaseClient();
  await Promise.all(
    businessIds.map(async (id) => {
      const [users, scans, categories, products] = await Promise.all([
        exactCount(supabase.from("business_members").select("id", { count: "exact", head: true }).eq("business_id", id)),
        exactCount(
          supabase
            .from("analytics_events")
            .select("id", { count: "exact", head: true })
            .eq("business_id", id)
            .eq("event_name", "menu_view"),
        ),
        exactCount(supabase.from("menu_categories").select("id", { count: "exact", head: true }).eq("business_id", id)),
        exactCount(supabase.from("menu_products").select("id", { count: "exact", head: true }).eq("business_id", id)),
      ]);
      stats.set(id, { users, scans, categories, products });
    }),
  );
  return stats;
}

export const getMyBusiness = cache(async function getMyBusiness(businessId: string): Promise<BusinessRecord | null> {
  const id = parseBusinessId(businessId);
  const user = await getAuthenticatedUser();
  if (!id || !user) {
    return null;
  }

  const { data, error } = await loadMemberBusinesses(user.id, id);

  if (error) {
    throwQueryError(error);
  }

  const member = data as { role: string; businesses: unknown } | null;
  const row = oneBusiness((member?.businesses ?? null) as BusinessRow | BusinessRow[] | null);
  if (!member || !row || !isBusinessRole(member.role)) {
    return null;
  }

  return toRecord(member.role, row);
});

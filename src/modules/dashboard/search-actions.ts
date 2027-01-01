"use server";

import { planAllowsFeature } from "@/lib/billing/plan-features";
import { parseBusinessId } from "@/lib/businesses/ids";
import { searchTerm } from "@/lib/menus/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { getMyBusiness } from "@/modules/businesses/queries";
import { getBusinessFeatureAccess, canAccessFeature } from "@/modules/team/queries";

export type DashboardSearchHit = {
  id: string;
  kind: "product" | "category" | "order" | "coupon" | "employee";
  title: string;
  subtitle: string | null;
  href: string;
};

export async function searchBusinessRecordsAction(input: {
  locale: string;
  businessId: string;
  query: string;
}): Promise<DashboardSearchHit[]> {
  const businessId = parseBusinessId(input.businessId);
  const term = searchTerm(input.query);
  if (!businessId || term.length < 2) return [];

  const business = await getMyBusiness(businessId);
  if (!business || business.suspendedAt) return [];

  const [access, entitlement] = await Promise.all([
    getBusinessFeatureAccess(businessId),
    loadBusinessEntitlement(businessId),
  ]);
  const onPlan = (feature: "menu" | "orders" | "coupons" | "hr") =>
    planAllowsFeature(entitlement, feature) && canAccessFeature(access, feature, "view");
  const locale = input.locale === "ar" || input.locale === "fr" ? input.locale : "en";
  const base = `/${locale}/dashboard/businesses/${businessId}`;
  const supabase = await createServerSupabaseClient();
  const like = `%${term}%`;
  const hits: DashboardSearchHit[] = [];

  const tasks: Array<Promise<void>> = [];

  if (onPlan("menu")) {
    tasks.push(
      (async () => {
        let result = await supabase
          .from("menu_products")
          .select("id, name, name_ar, name_fr")
          .eq("business_id", businessId)
          .or(`name.ilike.${like},name_ar.ilike.${like},name_fr.ilike.${like}`)
          .order("name", { ascending: true })
          .limit(6);
        if (result.error && (result.error.message ?? "").includes("name_fr")) {
          result = await supabase
            .from("menu_products")
            .select("id, name, name_ar")
            .eq("business_id", businessId)
            .or(`name.ilike.${like},name_ar.ilike.${like}`)
            .order("name", { ascending: true })
            .limit(6) as typeof result;
        }
        for (const row of result.data ?? []) {
          hits.push({
            id: `product:${row.id}`,
            kind: "product",
            title: locale === "ar" && row.name_ar ? row.name_ar : locale === "fr" && "name_fr" in row && row.name_fr ? row.name_fr : row.name,
            subtitle: locale === "ar" ? "منتج" : locale === "fr" ? "Produit" : "Product",
            href: `${base}/menu/products/${row.id}`,
          });
        }
      })(),
    );
    tasks.push(
      (async () => {
        let result = await supabase
          .from("menu_categories")
          .select("id, name, name_ar, name_fr")
          .eq("business_id", businessId)
          .or(`name.ilike.${like},name_ar.ilike.${like},name_fr.ilike.${like}`)
          .order("name", { ascending: true })
          .limit(4);
        if (result.error && (result.error.message ?? "").includes("name_fr")) {
          result = await supabase
            .from("menu_categories")
            .select("id, name, name_ar")
            .eq("business_id", businessId)
            .or(`name.ilike.${like},name_ar.ilike.${like}`)
            .order("name", { ascending: true })
            .limit(4) as typeof result;
        }
        for (const row of result.data ?? []) {
          hits.push({
            id: `category:${row.id}`,
            kind: "category",
            title: locale === "ar" && row.name_ar ? row.name_ar : locale === "fr" && "name_fr" in row && row.name_fr ? row.name_fr : row.name,
            subtitle: locale === "ar" ? "قسم" : locale === "fr" ? "Catégorie" : "Category",
            href: `${base}/menu?category=${row.id}`,
          });
        }
      })(),
    );
  }

  if (onPlan("orders")) {
    tasks.push(
      (async () => {
        const { data } = await supabase
          .from("menu_orders")
          .select("id, public_code, customer_name, status")
          .eq("business_id", businessId)
          .or(`public_code.ilike.${like},customer_name.ilike.${like}`)
          .order("created_at", { ascending: false })
          .limit(5);
        for (const row of data ?? []) {
          hits.push({
            id: `order:${row.id}`,
            kind: "order",
            title: row.public_code,
            subtitle: row.customer_name || row.status,
            href: `${base}/orders`,
          });
        }
      })(),
    );
  }

  if (onPlan("coupons")) {
    tasks.push(
      (async () => {
        const { data } = await supabase
          .from("business_coupons")
          .select("id, code, is_active")
          .eq("business_id", businessId)
          .ilike("code", like)
          .order("created_at", { ascending: false })
          .limit(4);
        for (const row of data ?? []) {
          hits.push({
            id: `coupon:${row.id}`,
            kind: "coupon",
            title: row.code,
            subtitle: locale === "ar" ? "كوبون" : locale === "fr" ? "Coupon" : "Coupon",
            href: `${base}/coupons?edit=${row.id}`,
          });
        }
      })(),
    );
  }

  if (onPlan("hr")) {
    tasks.push(
      (async () => {
        let result = await supabase
          .from("hr_employees")
          .select("id, full_name, full_name_ar, full_name_fr, job_title, employee_code")
          .eq("business_id", businessId)
          .or(
            `full_name.ilike.${like},full_name_ar.ilike.${like},full_name_fr.ilike.${like},job_title.ilike.${like},employee_code.ilike.${like}`,
          )
          .order("full_name", { ascending: true })
          .limit(5);
        if (result.error && (result.error.message ?? "").includes("full_name_fr")) {
          result = await supabase
            .from("hr_employees")
            .select("id, full_name, full_name_ar, job_title, employee_code")
            .eq("business_id", businessId)
            .or(
              `full_name.ilike.${like},full_name_ar.ilike.${like},job_title.ilike.${like},employee_code.ilike.${like}`,
            )
            .order("full_name", { ascending: true })
            .limit(5) as typeof result;
        }
        for (const row of result.data ?? []) {
          hits.push({
            id: `employee:${row.id}`,
            kind: "employee",
            title: locale === "ar" && row.full_name_ar ? row.full_name_ar : locale === "fr" && "full_name_fr" in row && row.full_name_fr ? row.full_name_fr : row.full_name,
            subtitle: row.job_title || row.employee_code,
            href: `${base}/hr/employees/${row.id}`,
          });
        }
      })(),
    );
  }

  await Promise.all(tasks);
  return hits.slice(0, 16);
}

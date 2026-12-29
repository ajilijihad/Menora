import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { basePlanColumns, fullPlanColumns, planLimitsFromRow, themePlanColumns, type PlanLimitSource } from "@/lib/billing/plan-catalog";
import { EnvConfigError } from "@/lib/env/error";
import { homepageCacheTag, publicPlansCacheTag } from "@/lib/homepage/cache";
import { homepageLoaderUrl } from "@/lib/homepage/media";
import { mergePlanCards, readHomepage, type HomepageContent, type PublicPlan } from "@/lib/homepage/schema";
import { getPublicEnv } from "@/lib/env/public";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export async function loadHomepage(): Promise<{
  content: HomepageContent;
  stored: boolean;
  valid: boolean;
  unavailable: boolean;
}> {
  const fallback = readHomepage(null);
  try {
    getPublicEnv();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return { content: fallback.content, stored: false, valid: false, unavailable: true };
    }
    throw error;
  }

  try {
    return await readHomepageCached();
  } catch {
    return { content: fallback.content, stored: false, valid: false, unavailable: true };
  }
}

async function readHomepageCached(): Promise<{
  content: HomepageContent;
  stored: boolean;
  valid: boolean;
  unavailable: boolean;
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag(homepageCacheTag);

  const fallback = readHomepage(null);
  const supabase = createPublicSupabaseClient();
  const result = await supabase.from("platform_homepage").select("content").eq("singleton", true).maybeSingle();
  if (result.error) {
    return { content: fallback.content, stored: false, valid: false, unavailable: true };
  }
  if (!result.data) {
    return { content: fallback.content, stored: false, valid: true, unavailable: false };
  }
  const parsed = readHomepage(result.data.content);
  return { content: parsed.content, stored: true, valid: parsed.valid, unavailable: false };
}

export async function loadPublicPlans(): Promise<PublicPlan[]> {
  try {
    getPublicEnv();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return [];
    }
    throw error;
  }

  try {
    return await readPublicPlansCached();
  } catch {
    return [];
  }
}

async function readPublicPlansCached(): Promise<PublicPlan[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicPlansCacheTag);

  const supabase = createPublicSupabaseClient();
  const themed = await supabase.from("subscription_plans").select(themePlanColumns).eq("is_active", true).order("amount_cents");
  let rows = themed.data as Array<PlanLimitSource & { id: string }> | null;
  if (themed.error) {
    const full = await supabase.from("subscription_plans").select(fullPlanColumns).eq("is_active", true).order("amount_cents");
    if (!full.error) {
      rows = full.data as Array<PlanLimitSource & { id: string }> | null;
    } else {
      const basic = await supabase.from("subscription_plans").select(basePlanColumns).eq("is_active", true).order("amount_cents");
      if (basic.error || !basic.data) {
        return [];
      }
      rows = basic.data as Array<PlanLimitSource & { id: string }>;
    }
  }
  if (!rows) {
    return [];
  }
  return rows.map((plan) => ({
    id: plan.id,
    ...planLimitsFromRow(plan),
  }));
}

export async function loadPlatformLoaderUrl(): Promise<string | null> {
  const page = await loadHomepage();
  try {
    return homepageLoaderUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, page.content.site.loaderPath);
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }
    throw error;
  }
}

export async function loadHomepageForEditor(): Promise<{
  content: HomepageContent;
  plans: PublicPlan[];
  stored: boolean;
  valid: boolean;
  unavailable: boolean;
}> {
  const [page, plans] = await Promise.all([loadHomepage(), loadPublicPlans()]);
  return { ...page, content: mergePlanCards(page.content, plans), plans };
}

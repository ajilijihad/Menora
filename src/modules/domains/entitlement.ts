import "server-only";

import { restoredDomainStatus } from "@/lib/domains/restore-status";
import { EnvConfigError } from "@/lib/env/error";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

type DomainStatus = "pending" | "verified" | "active" | "disabled";

type DomainRow = {
  id: string;
  business_id: string;
  status: DomainStatus;
  verified_at: string | null;
  updated_at: string;
  status_before_disable?: string | null;
};

function adminClient() {
  try {
    return createAdminSupabaseClient();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }
    throw error;
  }
}

function isOpenStatus(status: string): status is Exclude<DomainStatus, "disabled"> {
  return status === "pending" || status === "verified" || status === "active";
}

async function loadDomainRows(
  admin: ReturnType<typeof createAdminSupabaseClient>,
  businessId?: string,
): Promise<DomainRow[] | null> {
  let withPrevious = admin
    .from("custom_domains")
    .select("id, business_id, status, verified_at, updated_at, status_before_disable");
  if (businessId) {
    withPrevious = withPrevious.eq("business_id", businessId);
  }
  const previous = await withPrevious;
  if (!previous.error) {
    return previous.data ?? [];
  }

  let fallback = admin.from("custom_domains").select("id, business_id, status, verified_at, updated_at");
  if (businessId) {
    fallback = fallback.eq("business_id", businessId);
  }
  const rows = await fallback;
  if (rows.error) {
    console.error("custom domain entitlement read failed", rows.error.message);
    return null;
  }
  return rows.data ?? [];
}

export async function syncCustomDomainEntitlement(businessId?: string): Promise<void> {
  const admin = adminClient();
  if (!admin) {
    return;
  }

  const rows = await loadDomainRows(admin, businessId);
  if (!rows || rows.length === 0) {
    return;
  }

  const byBusiness = new Map<string, DomainRow[]>();
  for (const row of rows) {
    const current = byBusiness.get(row.business_id) ?? [];
    current.push(row);
    byBusiness.set(row.business_id, current);
  }

  await Promise.all(
    [...byBusiness.entries()].map(async ([id, domains]) => {
      const allowed = await admin.rpc("custom_domains_allowed", { target_business_id: id });
      if (allowed.error) {
        console.error("custom domain entitlement check failed", allowed.error.message);
        return;
      }

      const open = domains.find((domain) => isOpenStatus(domain.status)) ?? null;
      if (!allowed.data) {
        if (!open) {
          return;
        }
        const disabled = await admin
          .from("custom_domains")
          .update({ status: "disabled", status_before_disable: open.status })
          .eq("id", open.id)
          .in("status", ["pending", "verified", "active"]);
        if (disabled.error) {
          const fallback = await admin
            .from("custom_domains")
            .update({ status: "disabled" })
            .eq("id", open.id)
            .in("status", ["pending", "verified", "active"]);
          if (fallback.error) {
            console.error("custom domain disable failed", fallback.error.message);
          }
        }
        return;
      }

      if (open) {
        return;
      }

      const retired = domains
        .filter((domain) => domain.status === "disabled")
        .sort((left, right) => right.updated_at.localeCompare(left.updated_at));
      const chosen = retired[0];
      if (!chosen) {
        return;
      }

      const restored = await admin
        .from("custom_domains")
        .update({ status: restoredDomainStatus(chosen.verified_at, chosen.status_before_disable) })
        .eq("id", chosen.id)
        .eq("status", "disabled");
      if (restored.error) {
        console.error("custom domain restore failed", restored.error.message);
      }
    }),
  );
}

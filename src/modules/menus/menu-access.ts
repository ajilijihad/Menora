import "server-only";

import { parseBusinessId } from "@/lib/businesses/ids";
import { EnvConfigError } from "@/lib/env/error";
import type { TeamAction, TeamFeature } from "@/lib/team/features";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireFeaturePermission } from "@/modules/team/permissions";

export async function requireMenu(
  businessId: string,
  action: TeamAction = "edit",
  feature: TeamFeature = "menu",
) {
  const id = parseBusinessId(businessId);
  if (!id) {
    return null;
  }

  const gate = await requireFeaturePermission(id, feature, action);
  if (!gate.ok) {
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    return { unconfigured: false as const, business: gate.business, supabase };
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return { unconfigured: true as const, business: gate.business, supabase: null };
    }

    throw error;
  }
}

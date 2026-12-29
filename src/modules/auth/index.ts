import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { parseBrandColor } from "@/lib/businesses/brand-color";
import {
  defaultDashboardAppearance,
  parseDashboardFont,
  parseDashboardFontSize,
  type DashboardAppearance,
} from "@/lib/dashboard/appearance";
import { EnvConfigError } from "@/lib/env/error";
import { throwQueryError } from "@/lib/supabase/query-error";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type SessionUser = { id: string; email?: string };

/**
 * The signed-in user, for reading pages. The token's signature and expiry are checked
 * locally, which saves a round trip to the auth server on every page. Row-level security
 * trusts the same token, and memberships are still read from the database.
 *
 * Use `getVerifiedUser` for writes, admin access and billing.
 */
export const getAuthenticatedUser = cache(async function getAuthenticatedUser(): Promise<SessionUser | null> {
  try {
    // Auth token checks read the current time. Opt into the request inside the
    // nearest Suspense boundary (layouts/pages already wrap these reads).
    await connection();
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims.sub) {
      return null;
    }

    return { id: data.claims.sub, email: data.claims.email };
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }

    throw error;
  }
});

/** The signed-in user, confirmed by the auth server, so a revoked session is refused at once. */
export const getVerifiedUser = cache(async function getVerifiedUser() {
  try {
    await connection();
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return null;
    }

    return data.user;
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }

    throw error;
  }
});

export const getOwnProfile = cache(async function getOwnProfile() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, is_platform_admin, account_kind, avatar_path")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throwQueryError(error);
  }

  return data;
});

export const readOwnDashboardColor = cache(async function readOwnDashboardColor(): Promise<string | null> {
  const appearance = await readOwnDashboardAppearance();
  return appearance.color;
});

export const readOwnDashboardAppearance = cache(async function readOwnDashboardAppearance(): Promise<DashboardAppearance> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return defaultDashboardAppearance;
  }

  const supabase = await createServerSupabaseClient();
  const full = await supabase
    .from("profiles")
    .select("dashboard_color, dashboard_background, dashboard_font, dashboard_font_size")
    .eq("id", user.id)
    .maybeSingle();

  if (!full.error) {
    return {
      color: parseBrandColor(full.data?.dashboard_color),
      background: parseBrandColor(full.data?.dashboard_background),
      font: parseDashboardFont(full.data?.dashboard_font) ?? defaultDashboardAppearance.font,
      fontSize: parseDashboardFontSize(full.data?.dashboard_font_size) ?? defaultDashboardAppearance.fontSize,
    };
  }

  const colorOnly = await supabase
    .from("profiles")
    .select("dashboard_color")
    .eq("id", user.id)
    .maybeSingle();

  return {
    ...defaultDashboardAppearance,
    color: colorOnly.error ? null : parseBrandColor(colorOnly.data?.dashboard_color),
  };
});

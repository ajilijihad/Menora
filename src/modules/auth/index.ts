import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

import { hasSupabaseAuthCookie } from "@/lib/auth/session-cookie";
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

async function hasRequestSessionCookie(): Promise<boolean> {
  const store = await cookies();
  return hasSupabaseAuthCookie(store.getAll());
}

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
    // Anonymous visits have no session cookie. Skip JWT work on those pages.
    if (!(await hasRequestSessionCookie())) {
      return null;
    }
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
    if (!(await hasRequestSessionCookie())) {
      return null;
    }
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
  const full = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, is_platform_admin, account_kind, avatar_path, dashboard_color, dashboard_background, dashboard_font, dashboard_font_size",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (!full.error) {
    return full.data;
  }

  const basic = await supabase
    .from("profiles")
    .select("id, email, full_name, is_platform_admin, account_kind, avatar_path")
    .eq("id", user.id)
    .maybeSingle();

  if (basic.error) {
    throwQueryError(basic.error);
  }

  return basic.data;
});

export const readOwnDashboardColor = cache(async function readOwnDashboardColor(): Promise<string | null> {
  const appearance = await readOwnDashboardAppearance();
  return appearance.color;
});

function appearanceFromProfile(row: Record<string, unknown> | null): DashboardAppearance | null {
  if (!row || !("dashboard_color" in row) || !("dashboard_font" in row)) {
    return null;
  }
  return {
    color: parseBrandColor(typeof row.dashboard_color === "string" ? row.dashboard_color : null),
    background: parseBrandColor(typeof row.dashboard_background === "string" ? row.dashboard_background : null),
    font: parseDashboardFont(typeof row.dashboard_font === "string" ? row.dashboard_font : null) ?? defaultDashboardAppearance.font,
    fontSize:
      parseDashboardFontSize(typeof row.dashboard_font_size === "string" ? row.dashboard_font_size : null)
      ?? defaultDashboardAppearance.fontSize,
  };
}

export const readOwnDashboardAppearance = cache(async function readOwnDashboardAppearance(): Promise<DashboardAppearance> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return defaultDashboardAppearance;
  }

  const fromProfile = appearanceFromProfile((await getOwnProfile()) as Record<string, unknown> | null);
  if (fromProfile) {
    return fromProfile;
  }

  const supabase = await createServerSupabaseClient();
  const full = await supabase
    .from("profiles")
    .select("dashboard_color, dashboard_background, dashboard_font, dashboard_font_size")
    .eq("id", user.id)
    .maybeSingle();

  if (!full.error) {
    return appearanceFromProfile(full.data as Record<string, unknown> | null) ?? defaultDashboardAppearance;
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

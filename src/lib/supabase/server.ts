import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

import { getPublicEnv } from "@/lib/env/public";

import type { Database } from "./database.types";
import { supabaseFetch } from "./fetch";

/**
 * Session-scoped Supabase client for Server Components, Server Functions,
 * and Route Handlers. Tenant access is enforced by Postgres row-level security.
 * Cached once per request so layouts and pages share the same client.
 *
 * `cookies()` already postpones this to the incoming request. Do not await
 * `connection()` here — that is uncached IO and blocks instant navigations
 * from every layout that builds a session client.
 */
export const createServerSupabaseClient = cache(async function createServerSupabaseClient() {
  const env = getPublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      global: { fetch: supabaseFetch },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components cannot always write cookies. src/proxy.ts
            // refreshes the session and writes the updated cookies.
          }
        },
      },
    },
  );
});

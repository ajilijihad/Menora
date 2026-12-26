import "server-only";

import { parseBusinessId } from "@/lib/businesses/ids";
import { getAuthenticatedUser } from "@/modules/auth";

/**
 * Starts a page's queries at the same time as its access check, so the page waits for the
 * database once instead of twice.
 *
 * Await the result only after the access check has passed. Row-level security applies to the
 * queries either way, and nothing runs without a signed-in user. Only use it for reads.
 */
export function preload<T>(businessId: string, load: (businessId: string) => Promise<T>): Promise<T> {
  const loading = (async () => {
    // Also moves the work to request time, which the Supabase client needs.
    const user = await getAuthenticatedUser();
    const id = parseBusinessId(businessId);
    if (!user || !id) {
      throw new Error("Page data was requested without a session or a valid business.");
    }
    return load(id);
  })();
  // When the access check fails, nobody awaits this. The error still reaches a caller that does.
  loading.catch(() => {});
  return loading;
}

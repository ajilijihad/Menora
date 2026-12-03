"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { createBrowserSupabaseClient } from "@/lib/supabase/client";

/** Refresh the customer orders page when the user's menu_orders rows change. */
export function CustomerOrdersLive({ userId }: { userId: string }) {
  const router = useRouter();

  useEffect(() => {
    let channel: ReturnType<ReturnType<typeof createBrowserSupabaseClient>["channel"]> | null = null;
    try {
      const supabase = createBrowserSupabaseClient();
      channel = supabase
        .channel(`customer-orders-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "menu_orders",
            filter: `customer_user_id=eq.${userId}`,
          },
          () => {
            router.refresh();
          },
        )
        .subscribe();
    } catch {
      // Ignore missing browser env in non-interactive contexts.
    }

    return () => {
      if (channel) {
        try {
          void createBrowserSupabaseClient().removeChannel(channel);
        } catch {
          // no-op
        }
      }
    };
  }, [router, userId]);

  return null;
}

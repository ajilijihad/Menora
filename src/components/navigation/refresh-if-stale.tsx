"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * For pages whose data changes without the user doing anything (orders, reservations).
 * The browser's copy shows at once; if it is older than `maxAgeMs`, fresh data replaces it.
 */
export function RefreshIfStale({ renderedAt, maxAgeMs = 30_000 }: { renderedAt: number; maxAgeMs?: number }) {
  const router = useRouter();
  const refreshedAt = useRef<number | null>(null);

  useEffect(() => {
    if (Date.now() - renderedAt <= maxAgeMs) return;
    // Stops a wrong clock on this device from refreshing over and over.
    if (refreshedAt.current !== null && performance.now() - refreshedAt.current < maxAgeMs) return;
    refreshedAt.current = performance.now();
    router.refresh();
  }, [maxAgeMs, renderedAt, router]);

  return null;
}

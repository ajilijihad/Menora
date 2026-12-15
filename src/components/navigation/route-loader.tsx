"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { LoadingState } from "@/components/states/loading-state";

function RouteLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const previousKey = useRef(routeKey);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      let next: URL;
      try {
        next = new URL(href, window.location.href);
      } catch {
        return;
      }

      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search) {
        return;
      }

      // Locale soft-nav is handled by LocaleSwitchLink (full reload); skip blur spinner.
      const currentLocale = window.location.pathname.match(/^\/(en|ar)(?=\/|$)/)?.[1];
      const nextLocale = next.pathname.match(/^\/(en|ar)(?=\/|$)/)?.[1];
      if (currentLocale && nextLocale && currentLocale !== nextLocale) {
        return;
      }

      setPending(true);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (previousKey.current === routeKey) return;
    previousKey.current = routeKey;
    // Keep blur spinner until the next paint so loading.tsx can take over seamlessly.
    const frame = window.requestAnimationFrame(() => setPending(false));
    return () => window.cancelAnimationFrame(frame);
  }, [routeKey]);

  // Soft navigations that never settle (e.g. interrupted locale swaps) must not block forever.
  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setPending(false), 8_000);
    return () => window.clearTimeout(timer);
  }, [pending]);

  if (!pending) return null;

  return <LoadingState fullscreen />;
}

/** Instant blur spinner on link clicks; loading.tsx continues the same look. */
export function RouteLoader() {
  return (
    <Suspense fallback={null}>
      <RouteLoaderInner />
    </Suspense>
  );
}

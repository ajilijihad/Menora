"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { LoadingOverlay } from "@/components/states/loading-overlay";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { isCustomerAppPath } from "@/lib/orders/customer-app-path";

/** Pages already in the browser open faster than this, so the spinner does not flash over them. */
const SPINNER_DELAY_MS = 120;
/** A stuck navigation must not cover the page forever. */
const SAFETY_MS = 60_000;

function routeKeyOf(pathname: string, search: string) {
  return `${pathname}?${search}`;
}

function isDashboardPath(pathname: string) {
  return /^\/(en|ar|fr)\/dashboard(?:\/|$)/.test(pathname);
}

/** Dashboard pages keep the shell visible, so the full-page spinner stays off. */
function skipDashboardSpinner(fromPathname: string, toPathname: string) {
  return isDashboardPath(fromPathname) && isDashboardPath(toPathname);
}

/** Customer menu pages keep their loading boundary; skip the extra full-page cover. */
function skipCustomerSpinner(fromPathname: string, toPathname: string) {
  return isCustomerAppPath(fromPathname) && isCustomerAppPath(toPathname);
}

function skipRouteSpinner(fromPathname: string, toPathname: string) {
  return skipDashboardSpinner(fromPathname, toPathname) || skipCustomerSpinner(fromPathname, toPathname);
}

function pageStillLoading() {
  return Boolean(document.querySelector("[data-page-loading]"));
}

function RouteLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = routeKeyOf(pathname, searchParams.toString());
  const routeKeyRef = useRef(routeKey);
  const startedFrom = useRef(routeKey);
  const pendingRef = useRef(false);
  const delayTimer = useRef<number | undefined>(undefined);
  const safetyTimer = useRef<number | undefined>(undefined);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    routeKeyRef.current = routeKey;
  }, [routeKey]);

  useEffect(() => {
    function clearTimers() {
      window.clearTimeout(delayTimer.current);
      window.clearTimeout(safetyTimer.current);
    }

    function hide() {
      clearTimers();
      pendingRef.current = false;
      setVisible(false);
    }

    function begin() {
      startedFrom.current = routeKeyRef.current;
      pendingRef.current = true;
      clearTimers();
      delayTimer.current = window.setTimeout(() => setVisible(true), SPINNER_DELAY_MS);
      safetyTimer.current = window.setTimeout(hide, SAFETY_MS);
    }

    function finishIfReady() {
      if (!pendingRef.current || pageStillLoading()) return;
      if (routeKeyRef.current === startedFrom.current) return;
      window.requestAnimationFrame(() => {
        if (!pendingRef.current || pageStillLoading()) return;
        if (routeKeyRef.current === startedFrom.current) return;
        hide();
      });
    }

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
      if (skipRouteSpinner(window.location.pathname, next.pathname)) {
        return;
      }

      // Locale soft-nav is handled by LocaleSwitchLink (full reload); skip the spinner.
      const currentLocale = window.location.pathname.match(/^\/(en|ar|fr)(?=\/|$)/)?.[1];
      const nextLocale = next.pathname.match(/^\/(en|ar|fr)(?=\/|$)/)?.[1];
      if (currentLocale && nextLocale && currentLocale !== nextLocale) {
        return;
      }

      begin();
    }

    function onPopState() {
      const search = window.location.search.startsWith("?")
        ? window.location.search.slice(1)
        : window.location.search;
      if (routeKeyOf(window.location.pathname, search) === routeKeyRef.current) {
        return;
      }
      const fromPathname = routeKeyRef.current.slice(0, routeKeyRef.current.indexOf("?"));
      if (skipRouteSpinner(fromPathname, window.location.pathname)) {
        return;
      }
      begin();
    }

    function onSubmit(event: SubmitEvent) {
      if (event.defaultPrevented) return;
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.target && form.target !== "_self") return;
      if ((form.getAttribute("method") || "get").toLowerCase() !== "get") return;

      let next: URL;
      try {
        next = new URL(form.getAttribute("action") || window.location.href, window.location.href);
      } catch {
        return;
      }
      if (next.origin !== window.location.origin) return;

      const params = new URLSearchParams();
      for (const [key, value] of new FormData(form).entries()) {
        if (typeof value === "string") params.append(key, value);
      }
      next.search = params.toString();
      if (next.pathname === window.location.pathname && next.search === window.location.search) return;
      if (skipRouteSpinner(window.location.pathname, next.pathname)) return;

      begin();
    }

    const observer = new MutationObserver(finishIfReady);
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      clearTimers();
      observer.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    if (!pendingRef.current || pageStillLoading() || routeKey === startedFrom.current) return;
    const frame = window.requestAnimationFrame(() => {
      if (!pendingRef.current || pageStillLoading()) return;
      if (routeKeyRef.current === startedFrom.current) return;
      window.clearTimeout(delayTimer.current);
      window.clearTimeout(safetyTimer.current);
      pendingRef.current = false;
      setVisible(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [routeKey]);

  if (!visible) return null;

  const pageLang = document.documentElement.lang;
  const locale = isLocale(pageLang) ? pageLang : "en";

  return <LoadingOverlay label={getDictionary(locale).states.loading} />;
}

/** Full-page spinner until the next page has finished loading. */
export function RouteLoader() {
  return (
    <Suspense fallback={null}>
      <RouteLoaderInner />
    </Suspense>
  );
}

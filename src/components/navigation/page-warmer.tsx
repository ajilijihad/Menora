"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

type PrefetchOptions = NonNullable<Parameters<ReturnType<typeof useRouter>["prefetch"]>[1]>;

/** Matches `staleTimes.static` in next.config.ts: after this the browser drops a warmed page. */
const WARM_FOR_MS = 300_000;
const FIRST_PASS_DELAY_MS = 1_200;
/** Pages are loaded one after another so they never compete with what the user is doing. */
const BETWEEN_PAGES_MS = 350;
/** Several edits in a row cause one new pass, not one each. */
const AFTER_CHANGE_DELAY_MS = 3_000;
const EXPIRY_CHECK_MS = 30_000;
/** An open but unused tab stops loading pages. */
const ACTIVE_WITHIN_MS = 120_000;
/** Skips links the pointer only passes over. */
const HOVER_DELAY_MS = 60;

const dashboardPath = /^\/(en|ar)\/dashboard(?:\/|$)/;

function slowOrMeteredConnection(): boolean {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (!connection) return false;
  return connection.saveData === true || /(^|-)2g$/.test(connection.effectiveType ?? "");
}

/** The link's address when it opens another dashboard page in this tab. */
function dashboardHref(target: EventTarget | null): string | null {
  const anchor = target instanceof Element ? target.closest("a") : null;
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return null;

  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  const locale = dashboardPath.exec(url.pathname)?.[1];
  // Switching language reloads the whole page, so a warmed copy would not be used.
  if (!locale || locale !== dashboardPath.exec(window.location.pathname)?.[1]) return null;
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
  return `${url.pathname}${url.search}`;
}

/**
 * Loads dashboard pages into the browser before they are clicked, so they open at once.
 *
 * `hrefs` must only hold links this user may open. The server still checks access on every
 * one of these requests, exactly as it does for a click. Next.js turns prefetching off in
 * `next dev`, so this only has an effect in a production build.
 */
export function PageWarmer({ hrefs }: { hrefs: string[] }) {
  const router = useRouter();
  const hrefKey = hrefs.join("\n");
  const warmedAt = useRef(new Map<string, number>());

  useEffect(() => {
    const warmed = warmedAt.current;
    const background = hrefKey ? hrefKey.split("\n") : [];
    let passTimer: number | undefined;
    let hoverTimer: number | undefined;
    let hovered: string | null = null;
    let lastActive = performance.now();
    let stopped = false;

    function isWarm(href: string) {
      const at = warmed.get(href);
      return at !== undefined && performance.now() - at < WARM_FOR_MS;
    }

    function warm(href: string) {
      if (isWarm(href)) return;
      const startedAt = performance.now();
      warmed.set(href, startedAt);
      router.prefetch(href, {
        kind: "full" as PrefetchOptions["kind"],
        // Called when an edit or a refresh clears the browser's copy.
        onInvalidate: () => {
          if (warmed.get(href) === startedAt) warmed.delete(href);
          if (!stopped) schedulePass(AFTER_CHANGE_DELAY_MS);
        },
      });
    }

    function schedulePass(delay: number) {
      window.clearTimeout(passTimer);
      passTimer = window.setTimeout(runPass, delay);
    }

    function runPass() {
      if (document.hidden || slowOrMeteredConnection()) return;
      if (performance.now() - lastActive > ACTIVE_WITHIN_MS) return;
      const next = background.find((href) => href !== window.location.pathname && !isWarm(href));
      if (!next) return;
      warm(next);
      schedulePass(BETWEEN_PAGES_MS);
    }

    function onPointerOver(event: PointerEvent) {
      lastActive = performance.now();
      // A finger reports this on touch; onPress handles it without the delay.
      if (event.pointerType === "touch") return;
      const href = dashboardHref(event.target);
      if (href === hovered) return;
      hovered = href;
      window.clearTimeout(hoverTimer);
      if (href) hoverTimer = window.setTimeout(() => warm(href), HOVER_DELAY_MS);
    }

    function onPress(event: Event) {
      lastActive = performance.now();
      const href = dashboardHref(event.target);
      if (href) warm(href);
    }

    function onVisible() {
      if (document.hidden) return;
      lastActive = performance.now();
      schedulePass(BETWEEN_PAGES_MS);
    }

    schedulePass(FIRST_PASS_DELAY_MS);
    const expiryCheck = window.setInterval(runPass, EXPIRY_CHECK_MS);
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerdown", onPress, { passive: true });
    document.addEventListener("focusin", onPress);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      window.clearTimeout(passTimer);
      window.clearTimeout(hoverTimer);
      window.clearInterval(expiryCheck);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("focusin", onPress);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hrefKey, router]);

  return null;
}

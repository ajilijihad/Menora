"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { openPlanUpgrade } from "@/components/billing/plan-upgrade-dialog";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { TeamFeature } from "@/lib/team/features";
import {
  buildDashboardSearchPages,
  filterDashboardPages,
  type DashboardSearchPage,
} from "@/lib/dashboard/search-catalog";
import {
  searchBusinessRecordsAction,
  type DashboardSearchHit,
} from "@/modules/dashboard/search-actions";

type DashboardSearchProps = {
  locale: Locale;
  businessId: string;
  copy: DashboardCopy;
  canManage: boolean;
  viewFeatures: TeamFeature[] | null;
  planFeatures: TeamFeature[];
  includeBilling: boolean;
};

export function DashboardSearch({
  locale,
  businessId,
  copy,
  canManage,
  viewFeatures,
  planFeatures,
  includeBilling,
}: DashboardSearchProps) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [records, setRecords] = useState<DashboardSearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const deferredQuery = useDeferredValue(query.trim());
  const searching = loading || (query.trim() !== deferredQuery && query.trim().length >= 2);

  const pages = useMemo(
    () =>
      buildDashboardSearchPages({
        locale,
        businessId,
        copy,
        canManage,
        viewFeatures,
        planFeatures,
        includeBilling,
      }),
    [businessId, canManage, copy, includeBilling, locale, planFeatures, viewFeatures],
  );

  const pageHits = useMemo(
    () => filterDashboardPages(pages, deferredQuery),
    [deferredQuery, pages],
  );

  const menuHref = `/${locale}/dashboard/businesses/${businessId}/menu${
    deferredQuery ? `?q=${encodeURIComponent(deferredQuery)}` : ""
  }`;

  const flat: Array<{ key: string; label: string; href: string; subtitle?: string | null; locked?: boolean }> = useMemo(() => {
    const rows: Array<{ key: string; label: string; href: string; subtitle?: string | null; locked?: boolean }> = pageHits.map(
      (page: DashboardSearchPage) => ({
        key: `page:${page.id}`,
        label: page.label,
        href: page.href,
        locked: page.locked,
      }),
    );
    for (const hit of records) {
      rows.push({
        key: hit.id,
        label: hit.title,
        href: hit.href,
        subtitle: hit.subtitle,
      });
    }
    if (deferredQuery.length >= 2) {
      rows.push({
        key: "menu-search",
        label: copy.searchMenuHint.replace("{query}", deferredQuery),
        href: menuHref,
      });
    }
    return rows;
  }, [copy.searchMenuHint, deferredQuery, menuHref, pageHits, records]);

  useEffect(() => {
    if (deferredQuery.length < 2) {
      setRecords([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void searchBusinessRecordsAction({
      locale,
      businessId,
      query: deferredQuery,
    }).then((hits) => {
      if (cancelled) return;
      setRecords(hits);
      setLoading(false);
    }).catch(() => {
      if (cancelled) return;
      setRecords([]);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [businessId, deferredQuery, locale]);

  useEffect(() => {
    setActiveIndex(0);
  }, [flat]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function go(row: { href: string; locked?: boolean }) {
    setOpen(false);
    setQuery("");
    if (row.locked) {
      openPlanUpgrade();
      return;
    }
    router.push(row.href);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open && (event.key === "ArrowDown" || event.key === "Enter")) {
      setOpen(true);
    }
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!flat.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = flat[activeIndex] ?? flat[0];
      if (target) go(target);
    }
  }

  return (
    <div ref={rootRef} className="min-w-0 flex-1 lg:relative">
      <div className="relative">
      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <label className="sr-only" htmlFor="dashboard-search">
        {copy.search}
      </label>
      <input
        id="dashboard-search"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-busy={searching}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={copy.search}
        autoComplete="off"
        className="h-10 w-full rounded-full border border-line bg-surface ps-10 pe-10 text-base text-foreground sm:text-sm outline-none placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      />
      {searching ? (
        <LoaderCircle
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-brand"
          aria-hidden="true"
        />
      ) : null}
      </div>
      {open ? (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-3 top-full z-40 mt-2 max-h-[min(20rem,calc(100dvh-8rem))] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-1 shadow-[var(--shadow-card)] sm:inset-x-6 lg:inset-x-0 lg:top-[calc(100%+0.5rem)] lg:mt-0"
        >
          {searching ? (
            <div className="flex items-center gap-2 px-3 py-3 text-sm text-muted">
              <LoaderCircle className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />
              <span>{copy.searchLoading}</span>
            </div>
          ) : null}
          {!searching && flat.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted">{copy.searchEmpty}</p>
          ) : null}
          {flat.length > 0 ? (
            <>
              {pageHits.length > 0 ? (
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {copy.searchPages}
                </p>
              ) : null}
              {flat.map((row, index) => {
                const isPage = row.key.startsWith("page:");
                const showRecordsHeading =
                  !isPage &&
                  (index === 0 || flat[index - 1]?.key.startsWith("page:")) &&
                  row.key !== "menu-search";
                return (
                  <div key={row.key}>
                    {showRecordsHeading ? (
                      <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                        {copy.searchRecords}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(row)}
                      className={`flex min-h-10 w-full flex-col justify-center rounded-xl px-3 py-2 text-start text-sm transition ${
                        index === activeIndex ? "bg-brand/10 text-brand" : "hover:bg-surface-muted"
                      }`}
                    >
                      <span className="break-words font-medium">{row.label}</span>
                      {row.subtitle ? <span className="break-words text-xs text-muted">{row.subtitle}</span> : null}
                    </button>
                  </div>
                );
              })}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

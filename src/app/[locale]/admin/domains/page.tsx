import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, Globe, Search, Store } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AdminNotice, adminWhen } from "@/components/admin/frame";
import { Select } from "@/components/ui/select";
import { LoadingState } from "@/components/states/loading-state";
import { StatusPanel } from "@/components/states/status-panel";
import { adminHref } from "@/lib/admin/list";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { loadDomains } from "@/modules/admin/queries";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type DomainStatus = "pending" | "verified" | "active" | "disabled";

const fieldClassName =
  "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

const statusTone: Record<DomainStatus, string> = {
  pending: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  verified: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  disabled: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
};

const statusDot: Record<DomainStatus, string> = {
  pending: "bg-amber-500",
  verified: "bg-sky-500",
  active: "bg-emerald-500",
  disabled: "bg-slate-400",
};

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }
  return { title: getDictionary(locale).admin.navDomains, robots: { index: false, follow: false } };
}

export default async function DomainsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);
  return (
    <Suspense fallback={<LoadingState fullscreen label={dict.states.loading} />}>
      <Domains locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function isDomainStatus(value: string): value is DomainStatus {
  return value === "pending" || value === "verified" || value === "active" || value === "disabled";
}

async function Domains({ locale, searchParams }: { locale: Locale; searchParams: PageProps["searchParams"] }) {
  const dict = getDictionary(locale);
  const query = await searchParams;
  const list = await loadDomains({ q: first(query.q), status: first(query.status), page: first(query.page) });
  if ("denied" in list) {
    return <StatusPanel title={dict.admin.deniedTitle} description={dict.admin.deniedDescription} />;
  }
  if ("failed" in list) {
    return <StatusPanel title={dict.states.errorTitle} description={dict.states.errorDescription} />;
  }
  const copy = dict.admin;
  const statuses = [
    { value: "pending", label: dict.insights.statuses.pending },
    { value: "verified", label: dict.insights.statuses.verified },
    { value: "active", label: dict.insights.statuses.active },
    { value: "disabled", label: dict.insights.statuses.disabled },
  ];
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const pathname = `/${locale}/admin/domains`;
  const previousHref = adminHref(pathname, { q: list.term, status: list.status, page: list.page - 1 });
  const nextHref = adminHref(pathname, { q: list.term, status: list.status, page: list.page + 1 });

  return (
    <main className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col gap-5 px-4 py-6 lg:px-6 lg:py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{copy.navDomains}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{copy.domainsDescription}</p>
      </div>
      <AdminNotice copy={copy} notice={first(query.notice)} />
      <form action={pathname} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-end">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{copy.search}</span>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input name="q" defaultValue={list.term} placeholder={copy.search} className={`${fieldClassName} ps-10`} />
        </label>
        <label className="flex w-full flex-col gap-1.5 text-sm font-medium text-foreground sm:w-52">
          {copy.status}
          <Select
            name="status"
            defaultValue={list.status ?? "all"}
            options={[{ value: "all", label: copy.all }, ...statuses]}
            className={fieldClassName}
          />
        </label>
        <button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto">
          {copy.apply}
        </button>
      </form>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {list.rows.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted">{copy.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-sm">
              <thead>
                <tr className="border-b border-line bg-brand/[0.04] text-start">
                  <th className="px-5 py-3.5 font-medium text-foreground">{copy.columns.domain}</th>
                  <th className="px-5 py-3.5 font-medium text-foreground">{copy.columns.business}</th>
                  <th className="px-5 py-3.5 font-medium text-foreground">{copy.status}</th>
                  <th className="px-5 py-3.5 font-medium text-foreground">{copy.columns.when}</th>
                </tr>
              </thead>
              <tbody>
                {list.rows.map((row) => {
                  const status = isDomainStatus(row.status) ? row.status : null;
                  return (
                    <tr key={row.id} className="border-b border-line transition-colors last:border-b-0 hover:bg-surface-muted/60">
                      <td className="px-5 py-4">
                        {status === "active" ? (
                          <a
                            href={`https://${row.hostname}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2.5 font-medium text-foreground hover:text-brand"
                          >
                            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                              <Globe className="size-4" aria-hidden="true" />
                            </span>
                            <span className="break-all" dir="ltr">{row.hostname}</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-2.5 font-medium text-foreground">
                            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                              <Globe className="size-4" aria-hidden="true" />
                            </span>
                            <span className="break-all" dir="ltr">{row.hostname}</span>
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {row.businessName ? (
                          <Link
                            href={`/${locale}/admin/businesses?q=${encodeURIComponent(row.businessName)}`}
                            className="inline-flex items-center gap-2.5 text-foreground hover:text-brand"
                          >
                            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-muted">
                              <Store className="size-4" aria-hidden="true" />
                            </span>
                            {row.businessName}
                          </Link>
                        ) : (
                          <span className="text-muted">{copy.empty}</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status ? statusTone[status] : "bg-surface-muted text-muted"}`}>
                          <span className={`size-1.5 rounded-full ${status ? statusDot[status] : "bg-muted"}`} aria-hidden="true" />
                          {status ? dict.insights.statuses[status] : row.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted">{adminWhen(row.created_at, locale, dict.billing.openEnded)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm">
          <p className="text-muted">{copy.page} {list.page} / {pages}</p>
          <div className="flex items-center gap-1.5">
            {list.page > 1 ? (
              <Link href={previousHref} aria-label={copy.previous} className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            ) : (
              <span aria-disabled="true" className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-muted opacity-40">
                <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
              </span>
            )}
            <span aria-current="page" className="inline-flex size-10 items-center justify-center rounded-lg bg-brand text-sm font-medium text-white">{list.page}</span>
            {list.page < pages ? (
              <Link href={nextHref} aria-label={copy.next} className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            ) : (
              <span aria-disabled="true" className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-muted opacity-40">
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              </span>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

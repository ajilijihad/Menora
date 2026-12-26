import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, ListOrdered } from "lucide-react";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ReservationSettingsForm } from "@/components/reservations/reservation-settings-form";
import { ReservationsList } from "@/components/reservations/reservations-list";
import { RefreshIfStale } from "@/components/navigation/refresh-if-stale";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness, canEditMenu } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { ReservationMessageCode } from "@/lib/reservations/schema";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { getOrderingSettings } from "@/modules/orders/queries";
import {
  businessReservationStats,
  listBusinessReservationsPaginated,
  RESERVATIONS_PAGE_SIZE,
} from "@/modules/reservations/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).reservations.title,
    robots: { index: false, follow: false },
  };
}

export default function ReservationsPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <ReservationsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ReservationsContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.reservations;
  const query = await searchParams;
  const codeQuery = typeof query.q === "string" ? query.q : "";
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages
      ? copy.messages[notice as ReservationMessageCode]
      : null;
  const requestedPage = Number(
    typeof query.page === "string" ? query.page : "1",
  );
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0
      ? Math.floor(requestedPage)
      : 1;
  const loading = preload(businessId, (id) =>
    Promise.all([
      businessReservationStats(id),
      listBusinessReservationsPaginated(id, { page, pageSize: RESERVATIONS_PAGE_SIZE, code: codeQuery }),
      getOrderingSettings(id),
    ]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const showSettings = canEditBusiness(business.role);
  const renderedAt = new Date().getTime();

  const [stats, list, orderingSettings] = await loading;
  const settings = showSettings ? orderingSettings : null;

  const { total, totalPages, reservations, code } = list;
  const currentPage = list.page;
  const from = total === 0 ? 0 : (currentPage - 1) * list.pageSize + 1;
  const to = Math.min(currentPage * list.pageSize, total);
  const numbers = new Intl.NumberFormat(locale);
  const basePath = `/${locale}/dashboard/businesses/${business.id}/reservations`;

  const pageHref = (target: number, nextCode = code) => {
    const params = new URLSearchParams();
    if (nextCode) params.set("q", nextCode);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <RefreshIfStale renderedAt={renderedAt} />
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
      </div>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          icon={<ListOrdered className="size-5" />}
          tint="bg-orange-500/10 text-brand"
          label={copy.statTotal}
          value={numbers.format(stats.total)}
        />
        <Stat
          icon={<Clock3 className="size-5" />}
          tint="bg-amber-500/10 text-amber-700 dark:text-amber-300"
          label={copy.statPending}
          value={numbers.format(stats.pending)}
        />
        <Stat
          icon={<CheckCircle2 className="size-5" />}
          tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
          label={copy.statConfirmed}
          value={numbers.format(stats.confirmed)}
        />
        <Stat
          icon={<CalendarDays className="size-5" />}
          tint="bg-sky-500/10 text-sky-600 dark:text-sky-300"
          label={copy.statToday}
          value={numbers.format(stats.today)}
        />
      </section>

      {noticeText ? (
        <Notice tone={notice === "saved" ? "success" : "error"}>
          {noticeText}
        </Notice>
      ) : null}

      {showSettings && settings ? (
        <ReservationSettingsForm
          locale={locale}
          businessId={business.id}
          copy={copy}
          reservationEnabled={settings.reservationEnabled}
          reservationMaxDurationMinutes={settings.reservationMaxDurationMinutes}
        />
      ) : null}

      <section className="space-y-3">
        <form
          action={basePath}
          className="flex flex-col gap-2 rounded-3xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-end"
        >
          <label className="grid min-w-0 flex-1 gap-1.5 text-sm font-medium">
            {copy.searchLabel}
            <input
              name="q"
              defaultValue={code}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="h-11 rounded-xl border border-line bg-background px-3 font-mono uppercase tracking-wider"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-brand bg-brand/5 px-4 text-sm font-semibold text-brand sm:flex-none"
            >
              {copy.searchSubmit}
            </button>
            {code ? (
              <Link
                href={basePath}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-muted sm:flex-none"
              >
                {copy.clearSearch}
              </Link>
            ) : null}
          </div>
        </form>

        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight">{copy.title}</h2>
          {total > 0 ? (
            <p className="text-xs font-medium text-muted">
              {copy.showingReservations
                .replace("{from}", String(from))
                .replace("{to}", String(to))
                .replace("{total}", String(total))}
            </p>
          ) : null}
        </div>

        {reservations.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
            <p className="font-semibold">
              {code ? copy.noMatchTitle : copy.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-muted">
              {code ? copy.noMatchDescription : copy.emptyDescription}
            </p>
          </div>
        ) : (
          <>
            <ReservationsList
              key={`${currentPage}-${code}`}
              locale={locale}
              businessId={business.id}
              copy={copy}
              reservations={reservations}
            />

            {totalPages > 1 ? (
              <nav
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3"
                aria-label={copy.title}
              >
                <p className="text-sm font-medium text-muted">
                  {copy.pageOf
                    .replace("{page}", String(currentPage))
                    .replace("{total}", String(totalPages))}
                </p>
                <div className="flex items-center gap-2">
                  {currentPage > 1 ? (
                    <Link
                      href={pageHref(currentPage - 1)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold hover:bg-surface-muted"
                    >
                      {copy.previousPage}
                    </Link>
                  ) : (
                    <span className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold opacity-40">
                      {copy.previousPage}
                    </span>
                  )}
                  {currentPage < totalPages ? (
                    <Link
                      href={pageHref(currentPage + 1)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-brand bg-brand/5 px-3 text-sm font-semibold text-brand hover:bg-brand/10"
                    >
                      {copy.nextPage}
                    </Link>
                  ) : (
                    <span className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold opacity-40">
                      {copy.nextPage}
                    </span>
                  )}
                </div>
              </nav>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}

function Stat({
  icon,
  tint,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <article className="flex items-center gap-3 rounded-3xl border border-line bg-surface px-4 py-3 shadow-[var(--shadow-card)]">
      <span
        className={`inline-flex size-11 items-center justify-center rounded-2xl ${tint}`}
      >
        {icon}
      </span>
      <span>
        <span className="block text-sm text-muted">{label}</span>
        <span className="block text-2xl font-semibold tabular-nums">
          {value}
        </span>
      </span>
    </article>
  );
}

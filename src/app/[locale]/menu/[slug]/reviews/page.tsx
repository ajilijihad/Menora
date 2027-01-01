import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Suspense } from "react";

import { PublicReviewsList } from "@/components/reviews/public-reviews-list";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { isPublicSlug } from "@/lib/businesses/slug";
import { appearanceStyle } from "@/lib/menus/appearance";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";
import { localizedPublicMenu } from "@/lib/menus/public-menu";
import { getPublishedMenu } from "@/modules/menus/public-query";
import {
  getPublishedRatingSummary,
  listPublishedReviews,
} from "@/modules/reviews/queries";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isPublicSlug(slug)) {
    return { robots: { index: false, follow: false } };
  }
  return {
    title: getDictionary(locale).reviews.ratingsReviews,
    robots: { index: true, follow: true },
  };
}

export default function MenuReviewsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh flex-col justify-center bg-[var(--menu-bg,#f3e6d8)]">
          <LoadingState fullscreen />
        </main>
      }
    >
      <MenuReviewsContent params={params} />
    </Suspense>
  );
}

/** Format YYYY-MM-DD without reading wall-clock time (Cache Components-safe). */
function formatReviewDate(value: string, locale: Locale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value.slice(0, 10) || value;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

async function MenuReviewsContent({ params }: PageProps) {
  // Defer this segment to the request so any Date/Intl work is outside the prerender shell.
  await connection();

  const { locale, slug } = await params;
  if (!isLocale(locale) || !isPublicSlug(slug)) notFound();

  const { restorePublishedMenuForSlug } = await import("@/modules/admin/restore-published-menu");
  await restorePublishedMenuForSlug(slug);
  const result = await getPublishedMenu(slug);
  if (result.status !== "ready") notFound();

  const menu = localizedPublicMenu(result.menu, locale);
  const [summary, reviews] = await Promise.all([
    getPublishedRatingSummary(menu.businessId),
    listPublishedReviews(menu.businessId),
  ]);

  if (!summary.showRatings) notFound();

  const copy = getDictionary(locale).reviews;
  const average = summary.averageRating ?? 0;
  const count = summary.reviewCount;
  const listItems = reviews.map((review) => ({
    ...review,
    createdAtLabel: formatReviewDate(review.createdAt, locale),
  }));

  return (
    <main
      data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)}
      className="min-h-dvh bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={appearanceStyle(menu.appearance)}
    >
      <style>{`body > header { display: none !important; }`}</style>
      <header className="sticky top-0 z-10 border-b border-[var(--menu-primary)]/15 bg-[var(--menu-bg)]/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-12 max-w-lg items-center gap-2 px-2">
          <Link
            href={`/${locale}/menu/${menu.slug}`}
            aria-label={menu.name}
            className="grid size-10 place-items-center rounded-full hover:bg-black/5"
          >
            <ChevronLeft className="size-5 rtl:rotate-180" />
          </Link>
          <h1 className="flex-1 text-center text-base font-bold pe-10">
            {copy.ratingsReviews}
          </h1>
        </div>
      </header>

      <PublicReviewsList copy={copy} average={average} count={count} reviews={listItems} />
    </main>
  );
}

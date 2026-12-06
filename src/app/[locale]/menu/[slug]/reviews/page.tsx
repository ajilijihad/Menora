import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { PublicReviewsList } from "@/components/reviews/public-reviews-list";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { isPublicSlug } from "@/lib/businesses/slug";
import { getPublishedMenu } from "@/modules/menus/public-query";
import {
  getPublishedRatingSummary,
  listPublishedReviews,
} from "@/modules/reviews/queries";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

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

export default async function MenuReviewsPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isPublicSlug(slug)) notFound();

  const result = await getPublishedMenu(slug);
  if (result.status !== "ready") notFound();

  const menu = result.menu;
  const [summary, reviews] = await Promise.all([
    getPublishedRatingSummary(menu.businessId),
    listPublishedReviews(menu.businessId),
  ]);

  if (!summary.showRatings) notFound();

  const copy = getDictionary(locale).reviews;
  const average = summary.averageRating ?? 0;
  const count = summary.reviewCount;

  return (
    <main className="min-h-dvh bg-white text-black">
      <style>{`body > header { display: none !important; }`}</style>
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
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

      <PublicReviewsList
        locale={locale}
        copy={copy}
        average={average}
        count={count}
        reviews={reviews}
      />
    </main>
  );
}

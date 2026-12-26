import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Star } from "lucide-react";

import { Notice } from "@/components/auth/notice";
import { DashboardReviewsList } from "@/components/reviews/dashboard-reviews-list";
import { ShowRatingsToggle } from "@/components/reviews/show-ratings-toggle";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { ReviewsCopy } from "@/lib/i18n/reviews-copy";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { getOrderingSettings } from "@/modules/orders/queries";
import { listBusinessReviews } from "@/modules/reviews/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).reviews.dashboardTitle,
    robots: { index: false, follow: false },
  };
}

export default function ReviewsDashboardPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <ReviewsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ReviewsContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, (id) => Promise.all([listBusinessReviews(id), getOrderingSettings(id)]));
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).reviews;
  const [reviews, settings] = await loading;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages
      ? copy.messages[notice as keyof ReviewsCopy["messages"]]
      : null;
  const successNotices = new Set(["shown", "hidden", "ratings_on", "ratings_off"]);

  const visibleReviews = reviews.filter((review) => review.isVisible);
  const pendingCount = reviews.length - visibleReviews.length;
  const average =
    visibleReviews.length > 0
      ? visibleReviews.reduce((sum, review) => sum + review.rating, 0) / visibleReviews.length
      : 0;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.dashboardTitle}</h1>
        <p className="mt-1 text-sm text-muted">{copy.dashboardDescription}</p>
      </div>

      {noticeText ? (
        <Notice tone={successNotices.has(notice ?? "") ? "success" : "error"}>
          {noticeText}
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-end gap-4">
          <p className="text-4xl font-extrabold tabular-nums">{average.toFixed(1)}</p>
          <div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <Star
                  key={value}
                  className={`size-4 ${
                    value <= Math.round(average)
                      ? "fill-[#f5c518] text-[#f5c518]"
                      : "text-muted"
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-sm text-muted">
              {copy.visibleCount.replace("{count}", String(visibleReviews.length))}
              {" · "}
              {copy.pendingCount.replace("{count}", String(pendingCount))}
            </p>
          </div>
        </div>
        <ShowRatingsToggle
          key={settings.showRatings ? "ratings-on" : "ratings-off"}
          locale={locale}
          businessId={business.id}
          defaultChecked={settings.showRatings}
          copy={copy}
        />
      </div>

      <DashboardReviewsList
        locale={locale}
        businessId={business.id}
        copy={copy}
        reviews={reviews}
      />
    </main>
  );
}

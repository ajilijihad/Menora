"use client";

import { Eye, EyeOff, Star } from "lucide-react";
import { useMemo, useState } from "react";

import type { ReviewsCopy } from "@/lib/i18n/reviews-copy";
import type { Locale } from "@/lib/i18n/locales";
import { isReviewTagId } from "@/lib/reviews/tags";
import { setReviewVisibilityAction } from "@/modules/reviews/actions";
import type { DashboardReviewRecord } from "@/modules/reviews/queries";

type Filter = "visible" | "hidden";

type Props = {
  locale: Locale;
  businessId: string;
  copy: ReviewsCopy;
  reviews: DashboardReviewRecord[];
};

export function DashboardReviewsList({ locale, businessId, copy, reviews }: Props) {
  const [filter, setFilter] = useState<Filter>("visible");

  const visibleCount = reviews.filter((review) => review.isVisible).length;
  const hiddenCount = reviews.length - visibleCount;

  const filtered = useMemo(() => {
    if (filter === "visible") {
      return reviews.filter((review) => review.isVisible);
    }
    return reviews.filter((review) => !review.isVisible);
  }, [filter, reviews]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "visible", label: copy.filterVisible, count: visibleCount },
    { id: "hidden", label: copy.filterHidden, count: hiddenCount },
    
  ];

  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
        {copy.emptyDashboard}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                active
                  ? "border-brand bg-[color-mix(in_oklab,var(--brand)_12%,var(--surface))] text-brand"
                  : "border-line bg-surface text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                  active ? "bg-brand/15 text-brand" : "bg-surface-muted text-muted"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          {copy.emptyDashboard}
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
          {filtered.map((review) => {
            const name =
              review.isAnonymous || !review.displayName
                ? copy.anonymousName
                : review.displayName;
            return (
              <li key={review.id} className="px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="break-words font-semibold">{name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          review.isVisible
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {review.isVisible ? copy.visibleReview : copy.pendingReview}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {review.orderCode ? `#${review.orderCode}` : null}
                      {review.orderCode ? " · " : null}
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(review.createdAt))}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          className={`size-3.5 ${
                            value <= review.rating
                              ? "fill-[#f5c518] text-[#f5c518]"
                              : "text-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <form action={setReviewVisibilityAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={businessId} />
                      <input type="hidden" name="reviewId" value={review.id} />
                      <input
                        type="hidden"
                        name="visible"
                        value={review.isVisible ? "false" : "true"}
                      />
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full lg:h-8 border border-line bg-surface-muted/60 px-2.5 text-[11px] font-semibold text-foreground transition hover:bg-surface-muted"
                      >
                        {review.isVisible ? (
                          <>
                            <EyeOff className="size-3.5" aria-hidden="true" />
                            {copy.hideFromMenu}
                          </>
                        ) : (
                          <>
                            <Eye className="size-3.5" aria-hidden="true" />
                            {copy.showOnMenu}
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>
                {review.body ? (
                  <p dir="auto" className="mt-2 break-words text-sm leading-6 text-foreground">
                    {review.body}
                  </p>
                ) : null}
                {review.tags.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {review.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[color-mix(in_oklab,var(--brand)_12%,var(--surface))] px-2.5 py-1 text-[11px] font-semibold text-brand"
                      >
                        {isReviewTagId(tag) ? copy.tags[tag] : tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

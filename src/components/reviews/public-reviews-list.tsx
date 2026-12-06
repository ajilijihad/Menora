"use client";

import { Star } from "lucide-react";
import { useMemo, useState } from "react";

import type { ReviewsCopy } from "@/lib/i18n/reviews-copy";
import type { Locale } from "@/lib/i18n/locales";
import { isReviewTagId } from "@/lib/reviews/tags";
import type { PublicReviewRecord } from "@/modules/reviews/queries";

type Filter = "all" | "latest" | "good" | "bad";

type Props = {
  locale: Locale;
  copy: ReviewsCopy;
  average: number;
  count: number;
  reviews: PublicReviewRecord[];
};

function formatDate(value: string, locale: Locale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(
    date,
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`size-3.5 ${
            value <= rating ? "fill-[#f5c518] text-[#f5c518]" : "text-[#e2e2e2]"
          }`}
        />
      ))}
    </span>
  );
}

export function PublicReviewsList({ locale, copy, average, count, reviews }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const review of reviews) {
      for (const tag of review.tags) {
        map.set(tag, (map.get(tag) ?? 0) + 1);
      }
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [reviews]);

  const visible = useMemo(() => {
    let list = [...reviews];
    if (filter === "good") {
      list = list.filter((review) => review.rating >= 4);
    } else if (filter === "bad") {
      list = list.filter((review) => review.rating <= 2);
    }
    if (tagFilter) {
      list = list.filter((review) => review.tags.includes(tagFilter));
    }
    if (filter === "latest" || filter === "all") {
      list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    }
    return list;
  }, [filter, reviews, tagFilter]);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: copy.all },
    { id: "latest", label: copy.latest },
    { id: "good", label: copy.goodReviews },
    { id: "bad", label: copy.badReviews },
  ];

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-10 pt-2">
      <div className="flex items-end gap-3 border-b border-black/5 pb-4">
        <p className="text-5xl font-extrabold tabular-nums tracking-tight">
          {average.toFixed(1)}
        </p>
        <div className="pb-1">
          <Stars rating={Math.round(average)} />
          <p className="mt-1 text-sm text-[#777]">
            {copy.ratingsCount.replace("{count}", String(count))}
          </p>
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filters.map((entry) => {
          const active = filter === entry.id && !tagFilter;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                setFilter(entry.id);
                setTagFilter(null);
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                active
                  ? "border-[#f5c518] bg-[#fff8d6] text-black"
                  : "border-black/10 text-[#555]"
              }`}
            >
              {entry.label}
            </button>
          );
        })}
        {tagCounts.map(([tag, tagCount]) => {
          const active = tagFilter === tag;
          const label = isReviewTagId(tag) ? copy.tags[tag] : tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setTagFilter(active ? null : tag);
                setFilter("all");
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                active
                  ? "border-[#f5c518] bg-[#fff8d6] text-black"
                  : "border-black/10 text-[#555]"
              }`}
            >
              {label} {tagCount}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[#888]">{copy.noReviews}</p>
      ) : (
        <ul className="mt-4 divide-y divide-black/5">
          {visible.map((review) => {
            const name =
              review.isAnonymous || !review.displayName
                ? copy.anonymousName
                : review.displayName;
            const initial = name.slice(0, 1).toUpperCase();
            return (
              <li key={review.id} className="py-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ececec] text-sm font-bold text-[#555]">
                    {initial}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Stars rating={review.rating} />
                      <span className="text-xs text-[#888]">
                        {formatDate(review.createdAt, locale)}
                      </span>
                    </div>
                    {review.body ? (
                      <p dir="auto" className="mt-2 text-sm leading-6 text-[#333]">
                        {review.body}
                      </p>
                    ) : null}
                    {review.tags.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {review.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#fde8e4] px-2.5 py-1 text-[11px] font-semibold text-[#9a3b2f]"
                          >
                            {isReviewTagId(tag) ? copy.tags[tag] : tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {review.likedItems.length > 0 ? (
                      <p className="mt-2.5 text-xs text-[#666]">
                        <span className="me-1">😋 {copy.liked}</span>
                        {review.likedItems.join(" · ")}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

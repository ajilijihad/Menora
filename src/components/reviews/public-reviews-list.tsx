"use client";

import { Star } from "lucide-react";
import { useMemo, useState } from "react";

import type { ReviewsCopy } from "@/lib/i18n/reviews-copy";
import { isReviewTagId } from "@/lib/reviews/tags";
import type { PublicReviewRecord } from "@/modules/reviews/queries";

type Filter = "all" | "latest" | "good" | "bad";

export type PublicReviewListItem = PublicReviewRecord & {
  /** Preformatted on the server — avoid `new Date()` during client prerender. */
  createdAtLabel: string;
};

type Props = {
  copy: ReviewsCopy;
  average: number;
  count: number;
  reviews: PublicReviewListItem[];
};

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

export function PublicReviewsList({ copy, average, count, reviews }: Props) {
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
      // ISO timestamps sort lexicographically — no Date.now() / new Date() in prerender.
      list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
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
          <p className="mt-1 text-sm text-[var(--menu-text)]/55">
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
                  ? "border-[var(--menu-primary)] bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
                  : "border-[var(--menu-primary)]/20 text-[var(--menu-text)]/70"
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
                  ? "border-[var(--menu-primary)] bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
                  : "border-[var(--menu-primary)]/20 text-[var(--menu-text)]/70"
              }`}
            >
              {label} {tagCount}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--menu-text)]/55">{copy.noReviews}</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {visible.map((review) => {
            const name =
              review.isAnonymous || !review.displayName
                ? copy.anonymousName
                : review.displayName;
            const initial = name.slice(0, 1).toUpperCase();
            return (
              <li key={review.id} className="rounded-2xl bg-[color-mix(in_srgb,var(--menu-bg)_82%,white)] px-3 py-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--menu-primary)]/12 text-sm font-bold text-[var(--menu-primary)]">
                    {initial}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Stars rating={review.rating} />
                      <span className="text-xs text-[var(--menu-text)]/50">{review.createdAtLabel}</span>
                    </div>
                    {review.body ? (
                      <p dir="auto" className="mt-2 break-words text-sm leading-6 text-[var(--menu-text)]/80">
                        {review.body}
                      </p>
                    ) : null}
                    {review.tags.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {review.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[var(--menu-primary)]/12 px-2.5 py-1 text-[11px] font-semibold text-[var(--menu-primary)]"
                          >
                            {isReviewTagId(tag) ? copy.tags[tag] : tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {review.likedItems.length > 0 ? (
                      <p className="mt-2.5 text-xs text-[var(--menu-text)]/60">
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

"use client";

import Link from "next/link";

import type { Locale } from "@/lib/i18n/locales";
import type { PublicRating } from "@/lib/menus/public-menu";
import { formatReviewCount } from "@/lib/reviews/tags";

type Props = {
  locale: Locale;
  slug: string;
  typeLabel: string | null;
  rating: PublicRating;
  className?: string;
};

function RatingStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.5l2.72 5.51 6.08.89-4.4 4.29 1.04 6.07L12 16.4l-5.44 2.86 1.04-6.07-4.4-4.29 6.08-.89L12 2.5z"
      />
    </svg>
  );
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="none">
      <path
        d="M9 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MenuRatingSummary({ locale, slug, typeLabel, rating, className }: Props) {
  const href = `/${locale}/menu/${slug}/reviews`;
  const average = rating.average.toFixed(1);

  return (
    <div className={className}>
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] text-[#8a8a8a]">
        {typeLabel ? (
          <>
            <span>{typeLabel}</span>
            <span aria-hidden="true">•</span>
          </>
        ) : null}
        <Link
          href={href}
          className="inline-flex items-center gap-0.5 font-medium text-[#555] transition hover:text-black"
        >
          <RatingStar className="size-3.5 text-[#f5c518]" />
          <span className="tabular-nums text-[#222]">{average}</span>
          <span className="text-[#8a8a8a]">({formatReviewCount(rating.count)})</span>
          <Chevron className="size-3.5 opacity-60 rtl:rotate-180" />
        </Link>
      </p>
    </div>
  );
}

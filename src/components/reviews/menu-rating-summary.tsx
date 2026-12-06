import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";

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
          <Star className="size-3.5 fill-[#f5c518] text-[#f5c518]" aria-hidden="true" />
          <span className="tabular-nums text-[#222]">{average}</span>
          <span className="text-[#8a8a8a]">({formatReviewCount(rating.count)})</span>
          <ChevronRight className="size-3.5 opacity-60 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}

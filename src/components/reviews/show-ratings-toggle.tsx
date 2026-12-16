"use client";

import { useTransition } from "react";

import type { ReviewsCopy } from "@/lib/i18n/reviews-copy";
import type { Locale } from "@/lib/i18n/locales";
import { saveShowRatingsAction } from "@/modules/reviews/actions";

type Props = {
  locale: Locale;
  businessId: string;
  defaultChecked: boolean;
  copy: ReviewsCopy;
};

export function ShowRatingsToggle({ locale, businessId, defaultChecked, copy }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        startTransition(() => {
          void saveShowRatingsAction(formData);
        });
      }}
      className="shrink-0"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      <label
        className={`group inline-flex min-h-10 cursor-pointer items-center gap-3 ${
          pending ? "opacity-70" : ""
        }`}
      >
        <span className="hidden text-end sm:block">
          <span className="block text-sm font-bold text-foreground">{copy.showRatings}</span>
        </span>
        <span className="block text-sm font-bold text-foreground sm:hidden">
          {copy.showRatings}
        </span>
        <input
          type="checkbox"
          name="showRatings"
          defaultChecked={defaultChecked}
          disabled={pending}
          className="sr-only"
          onChange={(event) => {
            event.currentTarget.form?.requestSubmit();
          }}
        />
        <span
          className="relative h-6 w-11 shrink-0 rounded-full bg-line transition group-has-[:checked]:bg-brand after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition group-has-[:checked]:after:translate-x-5 rtl:group-has-[:checked]:after:-translate-x-5"
          aria-hidden="true"
        />
      </label>
    </form>
  );
}

"use client";

import { Frown, Smile, Star } from "lucide-react";
import { useMemo, useState, useTransition } from "react";

import type { ReviewsCopy } from "@/lib/i18n/reviews-copy";
import type { Locale } from "@/lib/i18n/locales";
import { tagsForRating, type ReviewTagId } from "@/lib/reviews/tags";
import { submitOrderReviewAction } from "@/modules/reviews/actions";
import type { MenuOrderItemRecord } from "@/modules/orders/queries";

type Props = {
  locale: Locale;
  orderId: string;
  businessName: string;
  logoUrl: string | null;
  items: MenuOrderItemRecord[];
  copy: ReviewsCopy;
  notice?: string | null;
};

const minBody = 6;

export function RateOrderForm({
  locale,
  orderId,
  businessName,
  logoUrl,
  items,
  copy,
  notice,
}: Props) {
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<ReviewTagId[]>([]);
  const [body, setBody] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [itemSentiment, setItemSentiment] = useState<Record<string, "like" | "dislike">>(
    {},
  );
  const [pending, startTransition] = useTransition();

  const availableTags = useMemo(() => (rating > 0 ? tagsForRating(rating) : []), [rating]);
  const prompt =
    rating <= 0
      ? null
      : rating <= 2
        ? copy.lowRatingPrompt
        : rating === 3
          ? copy.midRatingPrompt
          : copy.highRatingPrompt;
  const remaining = Math.max(0, minBody - body.trim().length);
  const noticeText =
    notice && notice in copy.messages
      ? copy.messages[notice as keyof ReviewsCopy["messages"]]
      : null;

  function toggleTag(tag: ReviewTagId) {
    setTags((current) =>
      current.includes(tag) ? current.filter((entry) => entry !== tag) : [...current, tag],
    );
  }

  function setSentiment(itemId: string, sentiment: "like" | "dislike") {
    setItemSentiment((current) => {
      if (current[itemId] === sentiment) {
        const next = { ...current };
        delete next[itemId];
        return next;
      }
      return { ...current, [itemId]: sentiment };
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1) {
      return;
    }
    const form = event.currentTarget;
    startTransition(() => {
      void submitOrderReviewAction(new FormData(form));
    });
  }

  if (notice === "saved") {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center">
        <p className="text-xl font-bold">{copy.thanksTitle}</p>
        <p className="mt-2 text-sm text-[var(--menu-text)]/65">{copy.thanksBody}</p>
        <a
          href={`/${locale}/account/orders`}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[var(--menu-primary)] px-5 text-sm font-bold text-[var(--menu-on-primary)]"
        >
          {copy.backToOrders}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-lg px-4 pb-28 pt-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="rating" value={rating || ""} />

      <div className="flex flex-col items-center text-center">
        <div className="size-16 overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))]">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-lg font-bold text-[var(--menu-primary)]">
              {businessName.slice(0, 1)}
            </span>
          )}
        </div>
        <h1 className="mt-4 text-xl font-bold tracking-tight">{copy.rateStore}</h1>

        <div className="mt-5 flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= rating;
            return (
              <button
                key={value}
                type="button"
                aria-label={`${value}`}
                aria-pressed={active}
                onClick={() => {
                  setRating(value);
                  setTags([]);
                }}
                className="grid size-11 place-items-center rounded-full transition hover:bg-[var(--menu-primary)]/10"
              >
                <Star
                  className={`size-9 ${active ? "fill-[var(--menu-primary)] text-[var(--menu-primary)]" : "text-[var(--menu-text)]/25"}`}
                  strokeWidth={1.75}
                />
              </button>
            );
          })}
        </div>
        {prompt ? <p className="mt-3 text-sm font-medium text-[var(--menu-text)]/80">{prompt}</p> : null}
      </div>

      {noticeText && notice !== "saved" ? (
        <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{noticeText}</p>
      ) : null}

      {availableTags.length > 0 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {availableTags.map((tag) => {
            const selected = tags.includes(tag);
            return (
              <label key={tag} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="tags"
                  value={tag}
                  checked={selected}
                  onChange={() => toggleTag(tag)}
                  className="sr-only"
                />
                <span
                  className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? "bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
                      : "bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] text-[var(--menu-text)]"
                  }`}
                >
                  {copy.tags[tag]}
                </span>
              </label>
            );
          })}
        </div>
      ) : null}

      <div className="mt-5 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] p-3">
        <textarea
          name="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={4}
          maxLength={2000}
          placeholder={copy.feedbackPlaceholder}
          className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-[var(--menu-text)]/45"
        />
        {body.trim().length > 0 && remaining > 0 ? (
          <p className="mt-1 text-xs text-[var(--menu-text)]/55">
            {copy.charsNeeded.replace("{count}", String(remaining))}
          </p>
        ) : null}
      </div>

      {items.length > 0 ? (
        <ul className="mt-6 divide-y divide-[var(--menu-primary)]/10 border-y border-[var(--menu-primary)]/10">
          {items.map((item) => {
            const name =
              locale === "ar" && item.nameAr ? item.nameAr : locale === "fr" && item.nameFr ? item.nameFr : item.name;
            const sentiment = itemSentiment[item.id];
            return (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))]">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" className="size-full object-cover" />
                  ) : null}
                </div>
                <p dir="auto" className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {name}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={copy.dislikeItem}
                    aria-pressed={sentiment === "dislike"}
                    onClick={() => setSentiment(item.id, "dislike")}
                    className={`grid size-10 place-items-center rounded-full ${
                      sentiment === "dislike" ? "bg-red-50 text-red-500" : "text-[#bbb]"
                    }`}
                  >
                    <Frown className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={copy.likeItem}
                    aria-pressed={sentiment === "like"}
                    onClick={() => setSentiment(item.id, "like")}
                    className={`grid size-10 place-items-center rounded-full ${
                      sentiment === "like" ? "bg-emerald-50 text-emerald-600" : "text-[#bbb]"
                    }`}
                  >
                    <Smile className="size-5" />
                  </button>
                </div>
                {sentiment ? (
                  <input type="hidden" name="itemSentiment" value={`${item.id}:${sentiment}`} />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      <label className="mt-5 flex items-center gap-2 text-sm font-medium text-[var(--menu-text)]">
        <input
          type="checkbox"
          name="anonymous"
          checked={anonymous}
          onChange={(event) => setAnonymous(event.target.checked)}
          className="size-4 rounded border-black/20"
        />
        {copy.anonymous}
      </label>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--menu-primary)]/10 bg-[var(--menu-bg)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          disabled={pending || rating < 1 || (body.trim().length > 0 && remaining > 0)}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)] disabled:opacity-50"
        >
          {pending ? copy.submitting : copy.submit}
        </button>
      </div>
    </form>
  );
}

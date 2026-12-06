"use client";

import { ImagePlus, Link2, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import type { AdsCopy } from "@/lib/i18n/ads-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  createAdAction,
  deleteAdAction,
  toggleAdAction,
} from "@/modules/ads/actions";
import type { BusinessAdRecord } from "@/modules/ads/queries";

type Props = {
  locale: Locale;
  businessId: string;
  copy: AdsCopy;
  ads: Array<BusinessAdRecord & { imageUrl: string | null }>;
};

export function AdsEditor({ locale, businessId, copy, ads }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [pending, startTransition] = useTransition();
  const atLimit = ads.length >= 8;

  return (
    <div className="space-y-6">
      <form
        action={(formData) => {
          startTransition(() => {
            void createAdAction(formData);
          });
        }}
        className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={businessId} />

        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">
              {copy.linkLabel}{" "}
              <span className="font-normal text-muted">({copy.optional})</span>
            </span>
            <span className="relative">
              <Link2 className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                name="linkUrl"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder={copy.linkPlaceholder}
                disabled={atLimit || pending}
                className="h-11 w-full rounded-xl border border-line bg-background pe-3 ps-10 text-sm outline-none focus:border-brand"
              />
            </span>
          </label>

          <div>
            <input
              ref={inputRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              required
              disabled={atLimit || pending}
              className="sr-only"
              onChange={(event) => {
                const form = event.currentTarget.form;
                if (!form || !event.currentTarget.files?.length) return;
                startTransition(() => {
                  void createAdAction(new FormData(form));
                });
              }}
            />
            <button
              type="button"
              disabled={atLimit || pending}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              {pending ? copy.uploading : copy.addBanner}
            </button>
          </div>
        </div>
        {atLimit ? <p className="mt-3 text-sm text-muted">{copy.maxReached}</p> : null}
      </form>

      {ads.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
          <p className="font-semibold">{copy.emptyTitle}</p>
          <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted">{copy.showing.replace("{count}", String(ads.length))}</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {ads.map((ad) => (
              <li
                key={ad.id}
                className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]"
              >
                <div className="aspect-[16/7] bg-surface-muted">
                  {ad.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ad.imageUrl} alt="" className="size-full object-cover" />
                  ) : null}
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        ad.isActive
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "bg-surface-muted text-muted"
                      }`}
                    >
                      {ad.isActive ? copy.active : copy.inactive}
                    </span>
                    {ad.linkUrl ? (
                      <a
                        href={ad.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-xs font-medium text-brand underline-offset-2 hover:underline"
                      >
                        {ad.linkUrl.replace(/^https:\/\//i, "")}
                      </a>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={toggleAdAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={businessId} />
                      <input type="hidden" name="adId" value={ad.id} />
                      <input type="hidden" name="isActive" value={ad.isActive ? "false" : "true"} />
                      <button
                        type="submit"
                        className="rounded-xl border border-line px-3 py-2 text-xs font-semibold hover:bg-surface-muted"
                      >
                        {ad.isActive ? copy.deactivate : copy.activate}
                      </button>
                    </form>
                    <form
                      action={deleteAdAction}
                      onSubmit={(event) => {
                        if (!window.confirm(copy.deleteConfirm)) {
                          event.preventDefault();
                        }
                      }}
                    >
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={businessId} />
                      <input type="hidden" name="adId" value={ad.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        {copy.delete}
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

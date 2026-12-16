"use client";

import { ImagePlus, Link2, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import type { AdsCopy } from "@/lib/i18n/ads-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { AdPlacement } from "@/lib/menus/public-menu";
import {
  createAdAction,
  deleteAdAction,
  toggleAdAction,
} from "@/modules/ads/actions";
import type { BusinessAdRecord } from "@/modules/ads/queries";

type AdWithUrl = BusinessAdRecord & { imageUrl: string | null };

type Props = {
  locale: Locale;
  businessId: string;
  copy: AdsCopy;
  ads: AdWithUrl[];
};

const MAX_BANNERS = 8;
const MAX_INTROS = 3;

export function AdsEditor({ locale, businessId, copy, ads }: Props) {
  const [placement, setPlacement] = useState<AdPlacement>("banner");
  const banners = ads.filter((ad) => ad.placement === "banner");
  const intros = ads.filter((ad) => ad.placement === "intro");
  const atLimit =
    placement === "intro" ? intros.length >= MAX_INTROS : banners.length >= MAX_BANNERS;

  return (
    <div className="space-y-8">
      <CreateAdForm
        locale={locale}
        businessId={businessId}
        copy={copy}
        placement={placement}
        onPlacementChange={setPlacement}
        atLimit={atLimit}
      />

      <AdSection
        title={copy.bannersSection}
        emptyTitle={copy.emptyTitle}
        emptyDescription={copy.placementBannerHint}
        showing={copy.showingBanners.replace("{count}", String(banners.length))}
        ads={banners}
        locale={locale}
        businessId={businessId}
        copy={copy}
        aspectClass="aspect-[16/7]"
      />

      <AdSection
        title={copy.introsSection}
        emptyTitle={copy.emptyTitle}
        emptyDescription={copy.placementIntroHint}
        showing={copy.showingIntros.replace("{count}", String(intros.length))}
        ads={intros}
        locale={locale}
        businessId={businessId}
        copy={copy}
        aspectClass="aspect-[3/4]"
      />
    </div>
  );
}

function CreateAdForm({
  locale,
  businessId,
  copy,
  placement,
  onPlacementChange,
  atLimit,
}: {
  locale: Locale;
  businessId: string;
  copy: AdsCopy;
  placement: AdPlacement;
  onPlacementChange: (value: AdPlacement) => void;
  atLimit: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        startTransition(() => {
          void createAdAction(formData);
        });
      }}
      className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      <input type="hidden" name="placement" value={placement} />

      <fieldset className="mb-4">
        <legend className="mb-2 text-sm font-medium">{copy.placementLabel}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <PlacementOption
            selected={placement === "banner"}
            label={copy.placementBanner}
            hint={copy.placementBannerHint}
            onSelect={() => onPlacementChange("banner")}
          />
          <PlacementOption
            selected={placement === "intro"}
            label={copy.placementIntro}
            hint={copy.placementIntroHint}
            onSelect={() => onPlacementChange("intro")}
          />
        </div>
      </fieldset>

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
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white disabled:opacity-60 sm:w-auto"
          >
            <ImagePlus className="size-4" aria-hidden="true" />
            {pending
              ? copy.uploading
              : placement === "intro"
                ? copy.addIntro
                : copy.addBanner}
          </button>
        </div>
      </div>
      {atLimit ? (
        <p className="mt-3 text-sm text-muted">
          {placement === "intro" ? copy.maxReachedIntros : copy.maxReachedBanners}
        </p>
      ) : null}
    </form>
  );
}

function PlacementOption({
  selected,
  label,
  hint,
  onSelect,
}: {
  selected: boolean;
  label: string;
  hint: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`rounded-2xl border px-4 py-3 text-start transition ${
        selected
          ? "border-brand bg-brand/10 text-brand"
          : "border-line bg-background text-foreground hover:bg-surface-muted"
      }`}
    >
      <span className="block text-sm font-semibold">{label}</span>
      <span className={`mt-0.5 block text-xs ${selected ? "text-brand/80" : "text-muted"}`}>
        {hint}
      </span>
    </button>
  );
}

function AdSection({
  title,
  emptyTitle,
  emptyDescription,
  showing,
  ads,
  locale,
  businessId,
  copy,
  aspectClass,
}: {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  showing: string;
  ads: AdWithUrl[];
  locale: Locale;
  businessId: string;
  copy: AdsCopy;
  aspectClass: string;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {ads.length > 0 ? <p className="text-sm text-muted">{showing}</p> : null}
      </div>

      {ads.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-8 text-center">
          <p className="font-semibold">{emptyTitle}</p>
          <p className="mt-1 text-sm text-muted">{emptyDescription}</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {ads.map((ad) => (
            <li
              key={ad.id}
              className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]"
            >
              <div className={`${aspectClass} bg-surface-muted`}>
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
                      className="min-w-0 truncate text-xs font-medium text-brand underline-offset-2 hover:underline"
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
                      className="min-h-10 rounded-xl border border-line px-3 py-2 text-xs font-semibold hover:bg-surface-muted"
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
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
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
      )}
    </section>
  );
}

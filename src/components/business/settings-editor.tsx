"use client";

import {
  Check,
  Clock,
  Coins,
  Copy,
  Globe,
  ImageIcon,
  Languages,
  Link2,
  MapPin,
  Phone,
  SlidersHorizontal,
  Store,
  Trash2,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";

import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

import { Notice } from "@/components/auth/notice";
import { useFormDirty } from "@/hooks/use-form-dirty";
import { useSoundPreference } from "@/hooks/use-sound-preference";
import { useSoundVolume } from "@/hooks/use-sound-volume";
import { playNotificationSound } from "@/lib/sound/play";
import { descriptionLimit, open24Hours, socialNetworks, timeZones, weekDays, type BusinessField, type BusinessFormValues, type BusinessMessageCode, type OpeningHours, type SocialNetwork, type WeekDay } from "@/lib/businesses/schema";
import { idleBusinessState } from "@/lib/businesses/form-state";
import type { BusinessCopy } from "@/lib/i18n/business-copy";
import { locales, type Locale } from "@/lib/i18n/locales";
import { saveBusinessAction } from "@/modules/businesses/actions";

const fieldClassName =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-foreground outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted";

const textareaClassName =
  "min-h-[8.5rem] w-full resize-y rounded-xl border border-line bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const sections = ["business-info", "opening-hours", "social-links", "media", "localization", "currency", "sound", "advanced"] as const;
const createSections = ["business-info", "opening-hours", "social-links", "media", "localization"] as const;

type SettingsEditorProps = {
  locale: Locale;
  copy: BusinessCopy;
  mode?: "create" | "edit";
  businessId?: string;
  initial: BusinessFormValues;
  logoUrl: string | null;
  coverUrl: string | null;
  menuOrigin: string | null;
  canDelete: boolean;
  deleteHref: string;
  notice: BusinessMessageCode | null;
  currency?: string;
  currencyOptions?: { value: string; label: string }[];
};

export function SettingsEditor({
  locale,
  copy,
  mode = "edit",
  businessId,
  initial,
  logoUrl,
  coverUrl,
  menuOrigin,
  canDelete,
  deleteHref,
  notice,
  currency,
  currencyOptions,
}: SettingsEditorProps) {
  const creating = mode === "create";
  const visibleSections = creating ? createSections : sections;
  const [state, action, pending] = useActionState(saveBusinessAction, idleBusinessState);
  const values = state.values ?? initial;
  const [hours, setHours] = useState<OpeningHours>(() => normalizeOpeningHours(values.hours));
  const [slug, setSlug] = useState(values.slug);
  const [descriptionCount, setDescriptionCount] = useState(values.description.length);
  const [descriptionArCount, setDescriptionArCount] = useState(values.descriptionAr.length);
  const [descriptionFrCount, setDescriptionFrCount] = useState(values.descriptionFr.length);
  const [defaultLanguage, setDefaultLanguage] = useState(values.defaultLanguage);
  const [enabledLanguages, setEnabledLanguages] = useState<string[]>(values.enabledLanguages ?? ["en", "ar", "fr"]);
  const [active, setActive] = useState<(typeof sections)[number]>("business-info");
  const [copied, setCopied] = useState(false);
  const fieldError = (field: BusinessField) => {
    const code = state.fieldErrors?.[field];
    return code ? copy.messages[code] : undefined;
  };
  const menuUrl = `${menuOrigin ?? ""}/menu/${slug || "…"}`;
  const formKey = `${state.status}:${state.message ?? ""}:${Object.values(state.fieldErrors ?? {}).join(",")}`;
  const { dirty, markDirty, formProps } = useFormDirty(formKey);
  const [trackedKey, setTrackedKey] = useState(formKey);
  if (trackedKey !== formKey) {
    setTrackedKey(formKey);
    setHours(normalizeOpeningHours(values.hours));
    setSlug(values.slug);
    setDescriptionCount(values.description.length);
    setDescriptionArCount(values.descriptionAr.length);
    setDescriptionFrCount(values.descriptionFr.length);
    setDefaultLanguage(values.defaultLanguage);
    setEnabledLanguages(values.enabledLanguages ?? ["en", "ar", "fr"]);
  }

  useEffect(() => {
    const nodes = visibleSections
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
        const id = visible?.target.id;
        if (id && visibleSections.some((section) => section === id)) {
          setActive(id as (typeof sections)[number]);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4] },
    );
    for (const node of nodes) {
      observer.observe(node);
    }
    return () => observer.disconnect();
  }, [visibleSections]);

  function copyMondayHours() {
    markDirty();
    setHours((current) => {
      const source = current.monday;
      const next = { ...current };
      for (const day of weekDays) {
        if (day === "monday") {
          continue;
        }
        next[day] = {
          closed: source.closed === true,
          open24: source.open24 === true,
          opens: source.open24 ? open24Hours.opens : source.opens,
          closes: source.open24 ? open24Hours.closes : source.closes,
        };
      }
      return next;
    });
  }

  async function copyMenuUrl() {
    if (!menuOrigin || !slug) {
      return;
    }
    try {
      await navigator.clipboard.writeText(`${menuOrigin}/menu/${slug}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const tabs: Array<{ id: (typeof sections)[number]; label: string; icon: LucideIcon }> = [
    { id: "business-info", label: copy.tabs.info, icon: Store },
    { id: "opening-hours", label: copy.tabs.hours, icon: Clock },
    { id: "social-links", label: copy.tabs.social, icon: Link2 },
    { id: "media", label: copy.tabs.media, icon: ImageIcon },
    { id: "localization", label: copy.tabs.localization, icon: Languages },
    ...(creating
      ? []
      : [
          ...(currency && currencyOptions
            ? [{ id: "currency" as const, label: copy.tabs.currency, icon: Coins }]
            : []),
          { id: "sound" as const, label: copy.tabs.sound, icon: Volume2 },
          { id: "advanced" as const, label: copy.tabs.advanced, icon: SlidersHorizontal },
        ]),
  ];

  return (
    <form
      key={formKey}
      action={action}
      className="flex flex-col gap-5"
      noValidate
      aria-busy={pending}
      {...formProps}
    >
      <input type="hidden" name="locale" value={locale} />
      {businessId ? <input type="hidden" name="businessId" value={businessId} /> : null}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{creating ? copy.createTitle : copy.settingsTitle}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{creating ? copy.createDescription : copy.settingsDescription}</p>
      </div>

      {notice === "saved" || notice === "image_failed" ? (
        <Notice tone={notice === "saved" ? "success" : "error"}>{copy.messages[notice]}</Notice>
      ) : null}
      {state.status === "error" && state.message ? <Notice tone="error">{copy.messages[state.message]}</Notice> : null}

      <div className="sticky -top-5 z-10 -mx-4 flex items-center gap-2 border-b border-line bg-background/95 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="min-w-0 flex-1 overflow-x-auto">
          <div className="flex min-w-max gap-2" role="tablist" aria-label={creating ? copy.createTitle : copy.settingsTitle}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = active === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${selected ? "border-brand bg-brand/10 text-brand" : "border-transparent text-muted hover:bg-surface"}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="submit"
          disabled={pending || (!creating && !dirty)}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
        >
          {pending ? copy.pending : creating ? copy.submitCreate : copy.submitSave}
        </button>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Section id="business-info" icon={<Store className="size-4" aria-hidden="true" />} title={copy.infoTitle} hint={copy.infoHint}>
            <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
              <Field label={copy.fields.name} htmlFor="name" required error={fieldError("name")}>
                <input id="name" name="name" required defaultValue={values.name} autoComplete="organization" className={fieldClassName} />
              </Field>
              <Field label={copy.fields.nameAr} htmlFor="nameAr" error={fieldError("nameAr")}>
                <input id="nameAr" name="nameAr" defaultValue={values.nameAr} dir="rtl" lang="ar" autoComplete="off" className={fieldClassName} />
              </Field>
              <Field label={copy.fields.nameFr} htmlFor="nameFr" error={fieldError("nameFr")}>
                <input id="nameFr" name="nameFr" defaultValue={values.nameFr} dir="ltr" lang="fr" autoComplete="off" className={fieldClassName} />
              </Field>
              <Field label={copy.fields.description} htmlFor="description" error={fieldError("description")}>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={descriptionLimit}
                  defaultValue={values.description}
                  onChange={(event) => setDescriptionCount(event.target.value.length)}
                  className={textareaClassName}
                />
                <p className="text-end text-xs text-muted">{descriptionCount}/{descriptionLimit}</p>
              </Field>
              <Field label={copy.fields.descriptionAr} htmlFor="descriptionAr" error={fieldError("descriptionAr")}>
                <textarea
                  id="descriptionAr"
                  name="descriptionAr"
                  rows={5}
                  maxLength={descriptionLimit}
                  defaultValue={values.descriptionAr}
                  dir="rtl"
                  lang="ar"
                  onChange={(event) => setDescriptionArCount(event.target.value.length)}
                  className={textareaClassName}
                />
                <p className="text-end text-xs text-muted">{descriptionArCount}/{descriptionLimit}</p>
              </Field>
              <Field label={copy.fields.descriptionFr} htmlFor="descriptionFr" error={fieldError("descriptionFr")}>
                <textarea
                  id="descriptionFr"
                  name="descriptionFr"
                  rows={5}
                  maxLength={descriptionLimit}
                  defaultValue={values.descriptionFr}
                  dir="ltr"
                  lang="fr"
                  onChange={(event) => setDescriptionFrCount(event.target.value.length)}
                  className={textareaClassName}
                />
                <p className="text-end text-xs text-muted">{descriptionFrCount}/{descriptionLimit}</p>
              </Field>
              <Field label={copy.fields.type} htmlFor="businessType" error={fieldError("businessType")}>
                <Select
                  id="businessType"
                  name="businessType"
                  defaultValue={values.businessType}
                  options={(["restaurant", "cafe", "bakery", "other"] as const).map((type) => ({ value: type, label: copy.types[type] }))}
                  className={fieldClassName}
                />
              </Field>
              <Field label={copy.fields.slug} htmlFor="slug" required error={fieldError("slug")}>
                <input id="slug" name="slug" required value={slug} onChange={(event) => setSlug(event.target.value)} autoComplete="off" className={fieldClassName} />
                <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                  <span className="min-w-0 flex-1 truncate">{menuUrl}</span>
                  <button type="button" onClick={copyMenuUrl} className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-line text-foreground hover:bg-surface-muted" aria-label={copy.copyUrl}>
                    {copied ? <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                  </button>
                </div>
                <p className="text-xs text-muted">{copy.slugRule}</p>
              </Field>
              <Field label={copy.fields.phone} htmlFor="phone" error={fieldError("phone")}>
                <span className="relative block">
                  <Phone className="pointer-events-none absolute start-3 top-3 size-4 text-muted" aria-hidden="true" />
                  <input id="phone" name="phone" type="tel" defaultValue={values.phone} autoComplete="tel" className={`${fieldClassName} ps-9`} />
                </span>
              </Field>
              <Field label={copy.fields.whatsapp} htmlFor="whatsapp" error={fieldError("whatsapp")}>
                <span className="relative block">
                  <Phone className="pointer-events-none absolute start-3 top-3 size-4 text-muted" aria-hidden="true" />
                  <input id="whatsapp" name="whatsapp" type="tel" defaultValue={values.whatsapp} autoComplete="tel" className={`${fieldClassName} ps-9`} />
                </span>
                <p className="text-xs text-muted">{copy.fields.whatsappHint}</p>
              </Field>
              <Field label={copy.fields.address} htmlFor="address" error={fieldError("address")}>
                <span className="relative block">
                  <MapPin className="pointer-events-none absolute start-3 top-3 size-4 text-muted" aria-hidden="true" />
                  <input id="address" name="address" defaultValue={values.address} autoComplete="street-address" className={`${fieldClassName} ps-9`} />
                </span>
              </Field>
              <Field label={copy.fields.mapUrl} htmlFor="mapUrl" error={fieldError("mapUrl")}>
                <span className="relative block">
                  <Link2 className="pointer-events-none absolute start-3 top-3 size-4 text-muted" aria-hidden="true" />
                  <input id="mapUrl" name="mapUrl" type="url" defaultValue={values.mapUrl} autoComplete="url" className={`${fieldClassName} ps-9`} />
                </span>
              </Field>
            </div>
          </Section>

          <Section id="opening-hours" icon={<Clock className="size-4" aria-hidden="true" />} title={copy.hoursTitle} hint={copy.hoursHint} action={<button type="button" onClick={copyMondayHours} className="inline-flex h-9 items-center rounded-xl border border-line bg-surface px-3 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">{copy.copyHours}</button>}>
            {fieldError("hours") ? <p className="mb-3 text-sm text-red-600 dark:text-red-300">{fieldError("hours")}</p> : null}
            <div className="flex flex-col gap-2">
              {weekDays.map((day) => (
                <HourRow
                  key={day}
                  day={day}
                  copy={copy}
                  hours={hours[day]}
                  onChange={(next) => {
                    markDirty();
                    setHours((current) => ({ ...current, [day]: next }));
                  }}
                />
              ))}
            </div>
          </Section>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Section id="social-links" icon={<Link2 className="size-4" aria-hidden="true" />} title={copy.socialTitle} hint={copy.socialHint}>
            {fieldError("social") ? <p className="mb-3 text-sm text-red-600 dark:text-red-300">{fieldError("social")}</p> : null}
            <div className="flex flex-col gap-3">
              {socialNetworks.map((network) => (
                <label key={network} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-3">
                  <SocialMark network={network} />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-xs font-medium text-foreground">{copy.social[network]}</span>
                    <input name={network} type="url" defaultValue={values.social[network]} placeholder="https://" autoComplete="url" className={fieldClassName} />
                  </span>
                </label>
              ))}
            </div>
          </Section>
          <Section id="media" icon={<ImageIcon className="size-4" aria-hidden="true" />} title={copy.mediaTitle} hint={copy.mediaHint}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <MediaField name="logo" removeName="removeLogo" label={copy.fields.logo} action={copy.changeLogo} hint={copy.imageHint} removeLabel={copy.removeImage} previewUrl={logoUrl} />
              <MediaField name="cover" removeName="removeCover" label={copy.fields.cover} action={copy.changeCover} hint={copy.imageHint} removeLabel={copy.removeImage} previewUrl={coverUrl} wide />
            </div>
          </Section>
        </div>
      </div>

      <Section id="localization" icon={<Languages className="size-4" aria-hidden="true" />} title={copy.localizationTitle} hint={copy.localizationHint}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={copy.fields.language} htmlFor="defaultLanguage">
            <Select
              id="defaultLanguage"
              name="defaultLanguage"
              value={defaultLanguage}
              onValueChange={(next) => {
                setDefaultLanguage(next);
                setEnabledLanguages((current) => (current.includes(next) ? current : [...current, next]));
                markDirty();
              }}
              options={[{ value: "en", label: copy.languages.en }, { value: "ar", label: copy.languages.ar }, { value: "fr", label: copy.languages.fr }]}
              className={fieldClassName}
            />
          </Field>
          <Field label={copy.fields.timeZone} htmlFor="timeZone" error={fieldError("timeZone")}>
            <Select
              id="timeZone"
              name="timeZone"
              searchable
              defaultValue={values.timeZone}
              options={[
                ...(timeZones.some((zone) => zone === values.timeZone) ? [] : [{ value: values.timeZone, label: values.timeZone }]),
                ...timeZones.map((zone) => ({ value: zone, label: zone })),
              ]}
              className={fieldClassName}
            />
          </Field>
        </div>
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">{copy.fields.menuLanguages}</legend>
          <p className="mt-1 text-sm text-muted">{copy.fields.menuLanguagesHint}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {locales.map((item) => {
              const locked = item === defaultLanguage;
              const checked = locked || (enabledLanguages ?? []).includes(item);
              return (
                <Checkbox
                  key={item}
                  id={`enabledLanguage-${item}`}
                  name={locked ? undefined : "enabledLanguage"}
                  value={item}
                  checked={checked}
                  disabled={locked}
                  onCheckedChange={(next) => {
                    setEnabledLanguages((current) => {
                      if (next) {
                        return current.includes(item) ? current : [...current, item];
                      }
                      return current.filter((language) => language !== item && language !== defaultLanguage).concat(defaultLanguage);
                    });
                    markDirty();
                  }}
                  label={copy.languages[item]}
                />
              );
            })}
          </div>
          <input type="hidden" name="enabledLanguage" value={defaultLanguage} />
          {fieldError("enabledLanguages") ? <p className="mt-2 text-sm text-red-600">{fieldError("enabledLanguages")}</p> : null}
        </fieldset>
      </Section>

      {creating ? null : (
        <>
          {currency && currencyOptions ? (
            <Section id="currency" icon={<Coins className="size-4" aria-hidden="true" />} title={copy.currencyTitle} hint={copy.currencyHint}>
              <div className="max-w-sm">
                <Select
                  id="currency"
                  name="currency"
                  defaultValue={currency}
                  onValueChange={markDirty}
                  options={currencyOptions}
                  className={fieldClassName}
                />
              </div>
            </Section>
          ) : null}
          <SoundPreferencesSection copy={copy} />
          <Section id="advanced" icon={<SlidersHorizontal className="size-4" aria-hidden="true" />} title={copy.advancedTitle} hint={copy.advancedHint}>
            {canDelete ? (
              <Link href={deleteHref} className="inline-flex h-10 items-center rounded-xl border border-red-300 px-4 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40">
                {copy.deleteLink}
              </Link>
            ) : (
              <p className="text-sm text-muted">{copy.readOnly}</p>
            )}
          </Section>
        </>
      )}
    </form>
  );
}

function SoundPreferencesSection({ copy }: { copy: BusinessCopy }) {
  const [notificationsSound, setNotificationsSound] = useSoundPreference("notifications", true);
  const [volume, setVolume] = useSoundVolume();
  const previewTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  function onVolumeChange(next: number) {
    setVolume(next);
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
    }
    previewTimerRef.current = window.setTimeout(() => {
      if (next > 0) {
        playNotificationSound({ ignoreEnabled: true });
      }
    }, 140);
  }

  return (
    <Section
      id="sound"
      icon={<Volume2 className="size-4" aria-hidden="true" />}
      title={copy.soundTitle}
      hint={copy.soundHint}
    >
      <div className="space-y-3">
        <div className="rounded-xl border border-line bg-surface-muted/40 px-3 py-3">
          <Checkbox
            checked={notificationsSound}
            onCheckedChange={(checked) => setNotificationsSound(checked)}
            label={copy.soundNotifications}
            description={copy.soundNotificationsHint}
          />
        </div>

        <div className="rounded-xl border border-line bg-surface-muted/40 px-3 py-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{copy.soundVolume}</p>
              <p className="text-xs text-muted">{copy.soundVolumeHint}</p>
            </div>
            <span className="tabular-nums text-sm font-semibold text-foreground">{volume}%</span>
          </div>
          <div className="relative flex h-8 items-center">
            <div className="pointer-events-none absolute inset-x-0 h-2.5 overflow-hidden rounded-full bg-line/70">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${volume}%` }}
                aria-hidden="true"
              />
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(event) => onVolumeChange(Number(event.target.value))}
              aria-label={copy.soundVolume}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={volume}
              className="relative z-10 h-8 w-full cursor-pointer appearance-none bg-transparent accent-[var(--brand)] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand [&::-moz-range-track]:h-2.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-2.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:mt-[-3px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:shadow-sm"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}

function Section({
  id,
  icon,
  title,
  hint,
  action,
  children,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  hint: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">{icon}</span>
          <span className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted">{hint}</p>
          </span>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  required = false,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor={htmlFor} className="font-medium text-foreground">
        {label}
        {required ? <span className="text-brand"> *</span> : null}
      </label>
      {children}
      {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}
    </div>
  );
}

function normalizeOpeningHours(hours: OpeningHours): OpeningHours {
  const next = { ...hours };
  for (const day of weekDays) {
    const value = hours[day];
    const open24 = value?.open24 === true;
    next[day] = {
      closed: value?.closed === true,
      open24,
      opens: open24 ? open24Hours.opens : value?.opens || "09:00",
      closes: open24 ? open24Hours.closes : value?.closes || "17:00",
    };
  }
  return next;
}

function HourRow({
  day,
  copy,
  hours,
  onChange,
}: {
  day: WeekDay;
  copy: BusinessCopy;
  hours: OpeningHours[WeekDay];
  onChange: (next: OpeningHours[WeekDay]) => void;
}) {
  const open24 = hours.open24 === true;
  const closed = hours.closed === true;
  const timesDisabled = closed || open24;

  function setOpen24(next: boolean) {
    if (closed) return;
    onChange(
      next
        ? {
            closed: false,
            open24: true,
            opens: open24Hours.opens,
            closes: open24Hours.closes,
          }
        : {
            closed: false,
            open24: false,
            opens: hours.opens === open24Hours.opens ? "09:00" : hours.opens,
            closes: hours.closes === open24Hours.closes ? "17:00" : hours.closes,
          },
    );
  }

  return (
    <div
      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-xl border border-line px-3 py-2 sm:grid-cols-[auto_minmax(6rem,1fr)_5.5rem] lg:grid-cols-[auto_7rem_5.5rem_auto_minmax(0,1fr)_minmax(0,1fr)] ${
        closed ? "bg-surface-muted/70" : "bg-surface"
      }`}
    >
      <Checkbox
        checked={!closed}
        onCheckedChange={(checked) =>
          onChange(
            checked
              ? { ...hours, closed: false, open24 }
              : { ...hours, closed: true, open24: false },
          )
        }
        ariaLabel={copy.days[day]}
      />
      {closed ? <input type="hidden" name={`${day}Closed`} value="on" /> : null}
      {open24 && !closed ? <input type="hidden" name={`${day}Open24`} value="on" /> : null}
      <input type="hidden" name={`${day}Opens`} value={open24 ? open24Hours.opens : hours.opens} />
      <input type="hidden" name={`${day}Closes`} value={open24 ? open24Hours.closes : hours.closes} />
      <span className="text-sm font-medium text-foreground">{copy.days[day]}</span>
      <span
        className={`inline-flex h-7 w-fit items-center rounded-full px-2 text-xs font-semibold ${
          closed
            ? "bg-rose-500/10 text-rose-600 dark:text-rose-300"
            : open24
              ? "bg-sky-500/10 text-sky-700 dark:text-sky-300"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        }`}
      >
        {closed ? copy.closed : open24 ? copy.open24 : copy.open}
      </span>
      <button
        type="button"
        disabled={closed}
        aria-pressed={open24}
        onClick={() => setOpen24(!open24)}
        className={`col-span-3 inline-flex h-10 items-center gap-2 rounded-xl border px-2.5 text-xs font-semibold transition sm:col-auto sm:h-9 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 ${
          open24
            ? "border-brand bg-brand text-white"
            : "border-line bg-surface text-muted hover:bg-surface-muted hover:text-foreground"
        }`}
      >
        <span
          className={`grid size-4 place-items-center rounded border ${
            open24 ? "border-white/80 bg-white/20" : "border-line bg-surface"
          }`}
          aria-hidden="true"
        >
          {open24 ? <Check className="size-3" strokeWidth={3} /> : null}
        </span>
        {copy.open24}
      </button>
      <div className={`col-span-3 flex items-center gap-2 text-xs sm:col-auto ${timesDisabled ? "text-muted/70" : "text-muted"}`}>
        <span className="w-12">{copy.opens}</span>
        <input
          type="time"
          value={open24 ? open24Hours.opens : hours.opens}
          disabled={timesDisabled}
          tabIndex={timesDisabled ? -1 : undefined}
          onChange={(event) =>
            onChange({
              closed: false,
              open24: false,
              opens: event.target.value,
              closes: hours.closes,
            })
          }
          className={`${fieldClassName} min-w-0 flex-1 ${timesDisabled ? "pointer-events-none opacity-50" : ""}`}
        />
      </div>
      <div className={`col-span-3 flex items-center gap-2 text-xs sm:col-auto ${timesDisabled ? "text-muted/70" : "text-muted"}`}>
        <span className="w-12">{copy.closes}</span>
        <input
          type="time"
          value={open24 ? open24Hours.closes : hours.closes}
          disabled={timesDisabled}
          tabIndex={timesDisabled ? -1 : undefined}
          onChange={(event) =>
            onChange({
              closed: false,
              open24: false,
              opens: hours.opens,
              closes: event.target.value,
            })
          }
          className={`${fieldClassName} min-w-0 flex-1 ${timesDisabled ? "pointer-events-none opacity-50" : ""}`}
        />
      </div>
    </div>
  );
}

function SocialMark({ network }: { network: SocialNetwork }) {
  const tone: Record<SocialNetwork, string> = {
    instagram: "bg-pink-500/10 text-pink-600",
    facebook: "bg-blue-500/10 text-blue-600",
    tiktok: "bg-slate-500/10 text-foreground",
    x: "bg-slate-500/10 text-foreground",
    website: "bg-brand/10 text-brand",
  };
  return (
    <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${tone[network]}`}>
      <SocialGlyph network={network} />
    </span>
  );
}

function SocialGlyph({ network }: { network: SocialNetwork }) {
  if (network === "website") {
    return <Globe className="size-4" aria-hidden="true" />;
  }
  const paths: Record<Exclude<SocialNetwork, "website">, string> = {
    instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 4.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5zm6.2-.9a1 1 0 1 0 1 1 1 1 0 0 0-1-1z",
    facebook: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z",
    tiktok: "M14 4v10.2a3.2 3.2 0 1 1-2.5-3.1V14a1.7 1.7 0 1 0 1.2 1.6V4h1.3a5.2 5.2 0 0 0 3.5 1.8V7.2A6.8 6.8 0 0 1 14 6.2V4z",
    x: "M6 5h3.2l2.6 3.6L14.8 5H18l-4.4 5.7L18.2 19h-3.2l-2.9-4-3.2 4H5.6l4.7-6.1L6 5z",
  };
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d={paths[network]} />
    </svg>
  );
}

function MediaField({
  name,
  removeName,
  label,
  action,
  hint,
  removeLabel,
  previewUrl,
  wide = false,
}: {
  name: string;
  removeName: string;
  label: string;
  action: string;
  hint: string;
  removeLabel: string;
  previewUrl: string | null;
  wide?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const shown = removed ? null : localPreview ?? previewUrl;

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  return (
    <div className="min-w-0 rounded-xl border border-line p-3">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className={wide ? "h-14 w-24 rounded-xl object-cover" : "size-14 rounded-xl object-cover"} />
        ) : (
          <span className={`inline-flex items-center justify-center rounded-xl bg-surface-muted text-muted ${wide ? "h-14 w-24" : "size-14"}`}>
            <ImageIcon className="size-5" aria-hidden="true" />
          </span>
        )}
        <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex h-10 items-center rounded-lg border border-line px-3 text-sm font-medium hover:bg-surface-muted sm:h-9">
          {action}
        </button>
        {previewUrl ? (
          <label className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line ${removed ? "bg-rose-500/10 text-rose-600" : "text-muted hover:text-foreground"}`}>
            <Checkbox
              name={removeName}
              checked={removed}
              visuallyHidden
              onCheckedChange={(checked) => {
                setRemoved(checked);
                if (checked) {
                  setLocalPreview(null);
                  if (inputRef.current) {
                    inputRef.current.value = "";
                  }
                }
              }}
            />
            <Trash2 className="size-4" aria-hidden="true" />
            <span className="sr-only">{removeLabel}</span>
          </label>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-muted">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) {
            return;
          }
          setRemoved(false);
          setLocalPreview(URL.createObjectURL(file));
        }}
      />
    </div>
  );
}

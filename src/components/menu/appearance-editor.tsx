"use client";

import { Crown, Monitor, Smartphone } from "lucide-react";
import { useActionState, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { ThemePicker } from "@/components/menu/theme-picker";
import { Select } from "@/components/ui/select";
import { MenuView } from "@/components/public-menu/menu-view";
import type { AppearanceCopy } from "@/lib/i18n/appearance-copy";
import type { MenuCopy } from "@/lib/i18n/menu-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  cardLayouts,
  contrastRatio,
  defaultAppearance,
  featuredStyles,
  fontChoices,
  imageRatios,
  menuThemes,
  navStyles,
  spacingSteps,
  typeScales,
  type MenuAppearance,
} from "@/lib/menus/appearance";
import { previewMenu, restoredAppearance, withSampleDishes } from "@/lib/menus/preview-menu";
import type { PublicMenu } from "@/lib/menus/public-menu";
import { saveAppearanceAction } from "@/modules/menus/appearance-actions";

type AppearanceEditorProps = {
  locale: Locale;
  copy: AppearanceCopy;
  menuCopy: MenuCopy;
  publicCopy: PublicMenuCopy;
  businessId: string;
  backHref: string;
  appearance: MenuAppearance;
  menu: PublicMenu;
  allowedThemes: readonly (typeof menuThemes)[number][];
  canEdit: boolean;
};

type PreviewMode = "desktop" | "mobile";

export function AppearanceEditor({
  locale,
  copy,
  menuCopy,
  publicCopy,
  businessId,
  backHref,
  appearance,
  menu,
  allowedThemes,
  canEdit,
}: AppearanceEditorProps) {
  const [saved, setSaved] = useState(appearance);
  const [draft, setDraft] = useState(appearance);
  const [baseMenu, setBaseMenu] = useState(menu);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("desktop");
  const [confirming, setConfirming] = useState(false);
  const [planLocked, setPlanLocked] = useState(false);
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const planRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, pending] = useActionState(saveAppearanceAction, null);
  const [appliedSave, setAppliedSave] = useState<typeof state>(null);
  const titleId = useId();
  if (state && state.appearance && appliedSave !== state) {
    setAppliedSave(state);
    setSaved(state.appearance);
    setDraft(state.appearance);
    if (state.ok) {
      setBaseMenu((current) => ({ ...current, logoUrl: state.logoUrl, coverUrl: state.coverUrl }));
    }
  }
  const dirty = !sameAppearance(draft, saved);
  const usingSamples = baseMenu.categories.length === 0;
  const preview = useMemo(() => {
    const next = previewMenu(baseMenu, draft, {
      logoUrl: baseMenu.logoUrl,
      coverUrl: baseMenu.coverUrl,
    });
    return withSampleDishes(next, copy.sampleCategory, copy.sampleDish);
  }, [baseMenu, copy.sampleCategory, copy.sampleDish, draft]);
  const lowContrast = contrastRatio(draft.text, draft.background) < 4.5;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (confirming && !dialog.open) {
      dialog.showModal();
    }

    if (!confirming && dialog.open) {
      dialog.close();
    }
  }, [confirming]);

  useEffect(() => {
    const dialog = planRef.current;
    if (!dialog) {
      return;
    }
    if (planLocked && !dialog.open) {
      dialog.showModal();
    }
    if (!planLocked && dialog.open) {
      dialog.close();
    }
  }, [planLocked]);

  function guardTheme(event: FormEvent<HTMLFormElement>) {
    const submitter = event.nativeEvent instanceof SubmitEvent ? event.nativeEvent.submitter : null;
    const theme = submitter instanceof HTMLButtonElement && submitter.name === "applyTheme"
      ? submitter.value
      : draft.theme;
    if (!allowedThemes.includes(theme as (typeof menuThemes)[number])) {
      event.preventDefault();
      setPlanLocked(true);
    }
  }

  function update<K extends keyof MenuAppearance>(key: K, value: MenuAppearance[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function requestCancel() {
    if (!dirty) {
      router.push(backHref);
      return;
    }

    setConfirming(true);
  }

  function resetDraft() {
    setDraft(saved);
  }

  return (
    <div className="flex flex-col">
      <form action={formAction} onSubmit={guardTheme} className="flex flex-col gap-4">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={businessId} />
        <input type="hidden" name="theme" value={draft.theme} />
        {/* Page height = Theme editor through Save/Reset. Preview matches that height and scrolls inside. */}
        <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4">
            <fieldset disabled={!canEdit || pending} className="flex flex-col gap-4 disabled:opacity-70">
              <legend className="text-lg font-semibold">{copy.title}</legend>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{copy.description}</p>
              {!canEdit ? <p className="text-sm text-zinc-600 dark:text-zinc-400">{copy.readOnly}</p> : null}
              <ColorField label={copy.primary} name="primary" value={draft.primary} onChange={(value) => update("primary", value)} />
              <ColorField label={copy.secondary} name="secondary" value={draft.secondary} onChange={(value) => update("secondary", value)} />
              <ColorField label={copy.background} name="background" value={draft.background} onChange={(value) => update("background", value)} />
              <ColorField label={copy.text} name="text" value={draft.text} onChange={(value) => update("text", value)} />
              {lowContrast ? <p className="text-sm text-amber-800 dark:text-amber-300">{copy.contrast}</p> : null}
              <Choice label={copy.font} name="font" value={draft.font} options={fontChoices} labels={copy.fonts} onChange={(value) => update("font", value)} />
              <Choice label={copy.typeScale} name="typeScale" value={draft.typeScale} options={typeScales} labels={copy.scales} onChange={(value) => update("typeScale", value)} />
              <Choice label={copy.cardLayout} name="cardLayout" value={draft.cardLayout} options={cardLayouts} labels={copy.cards} onChange={(value) => update("cardLayout", value)} />
              <Choice label={copy.imageRatio} name="imageRatio" value={draft.imageRatio} options={imageRatios} labels={copy.ratios} onChange={(value) => update("imageRatio", value)} />
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium">{copy.radius}: {draft.radius}</span>
                <input
                  type="range"
                  name="radius"
                  min={0}
                  max={32}
                  step={1}
                  value={draft.radius}
                  onChange={(event) => update("radius", Number(event.target.value))}
                />
              </label>
              <Choice label={copy.spacing} name="spacing" value={draft.spacing} options={spacingSteps} labels={copy.spaces} onChange={(value) => update("spacing", value)} />
              <Choice label={copy.navStyle} name="navStyle" value={draft.navStyle} options={navStyles} labels={copy.navs} onChange={(value) => update("navStyle", value)} />
              <Choice label={copy.featuredStyle} name="featuredStyle" value={draft.featuredStyle} options={featuredStyles} labels={copy.featured} onChange={(value) => update("featuredStyle", value)} />
            </fieldset>
            <div aria-live="polite" role="status" className="text-sm">
              {state?.ok && !dirty ? <p className="text-emerald-800 dark:text-emerald-300">{copy.saved}</p> : null}
              {state && !state.ok ? <p className="text-red-700 dark:text-red-300">{menuCopy.messages[state.message]}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {canEdit ? (
                <>
                  <button type="submit" disabled={pending || !dirty} className="h-10 rounded-full bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900">
                    {pending ? copy.saving : copy.save}
                  </button>
                  <button type="button" onClick={resetDraft} disabled={pending || !dirty} className="h-10 rounded-full border border-zinc-300 px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700">
                    {copy.reset}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setDraft(restoredAppearance(draft.theme))}
                    className="h-10 rounded-full border border-zinc-300 px-4 text-sm font-medium dark:border-zinc-700"
                  >
                    {copy.restore}
                  </button>
                </>
              ) : null}
              <button type="button" onClick={requestCancel} className="h-10 rounded-full border border-zinc-300 px-4 text-sm font-medium dark:border-zinc-700">
                {copy.cancel}
              </button>
            </div>
          </div>

          <section
            aria-labelledby={titleId}
            className="flex min-w-0 flex-col max-lg:h-[min(40rem,70dvh)] lg:h-0 lg:min-h-full"
          >
            <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
              <h2 id={titleId} className="text-lg font-semibold">{copy.preview}</h2>
            </div>
            {usingSamples ? <p className="mb-3 shrink-0 text-sm text-zinc-600 dark:text-zinc-400">{copy.sampleNote}</p> : null}
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="relative z-30 flex shrink-0 flex-wrap items-start justify-between gap-2 p-3">
                <div className="min-w-0 w-[26rem] max-w-full">
                  <ThemePicker
                    themes={menuThemes}
                    names={copy.themes}
                    savedTheme={saved.theme}
                    draftTheme={draft.theme}
                    canEdit={canEdit}
                    pending={pending}
                    label={menuCopy.displayStyle}
                    previewLabel={copy.previewTheme}
                    applyLabel={copy.applyTheme}
                    allowed={allowedThemes}
                    onPreview={(theme) => setDraft(defaultAppearance(theme))}
                    onLocked={() => setPlanLocked(true)}
                  />
                </div>
                <div role="radiogroup" aria-label={copy.preview} className="flex gap-2">
                  {(["desktop", "mobile"] as const).map((mode) => {
                    const selected = previewMode === mode;
                    return (
                      <label
                        key={mode}
                        className={
                          selected
                            ? "relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand/10 ps-5 pe-4 text-sm font-medium text-brand"
                            : "inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm text-muted"
                        }
                      >
                        {selected ? <span aria-hidden="true" className="absolute start-1.5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-brand" /> : null}
                        <input
                          type="radio"
                          name="previewMode"
                          value={mode}
                          checked={selected}
                          onChange={() => setPreviewMode(mode)}
                          className="sr-only"
                        />
                        {mode === "desktop" ? <Monitor className="size-4 shrink-0" aria-hidden="true" /> : <Smartphone className="size-4 shrink-0" aria-hidden="true" />}
                        {mode === "desktop" ? copy.desktop : copy.mobile}
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="relative z-0 isolate flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 pt-1">
              {previewMode === "mobile" ? (
                <div className="relative flex h-[min(100%,46rem)] w-full max-w-[24.5rem] shrink-0 items-stretch justify-center px-3">
                  <span aria-hidden="true" className="absolute start-0 top-[7.5rem] h-8 w-1 rounded-s-md bg-zinc-700 dark:bg-zinc-500" />
                  <span aria-hidden="true" className="absolute start-0 top-[10.5rem] h-14 w-1 rounded-s-md bg-zinc-700 dark:bg-zinc-500" />
                  <span aria-hidden="true" className="absolute start-0 top-[14.5rem] h-14 w-1 rounded-s-md bg-zinc-700 dark:bg-zinc-500" />
                  <span aria-hidden="true" className="absolute end-0 top-[11rem] h-20 w-1 rounded-e-md bg-zinc-700 dark:bg-zinc-500" />

                  <div className="relative flex h-full w-full max-w-[390px] flex-col overflow-hidden rounded-[2.75rem] bg-zinc-950 p-[0.65rem] shadow-[0_25px_60px_-20px_rgba(15,23,42,0.55)] ring-1 ring-zinc-800">
                    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[2.15rem] bg-white dark:bg-zinc-900">
                      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center">
                        <span className="h-7 w-[7.5rem] rounded-full bg-zinc-950 shadow-inner" />
                      </div>
                      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <MenuView menu={preview} locale={locale} copy={publicCopy} />
                      </div>
                      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center">
                        <span className="h-1 w-28 rounded-full bg-zinc-950/80" />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-[min(100%,42rem)] w-full max-w-5xl flex-col items-center">
                  {/* Monitor */}
                  <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[1.25rem] bg-zinc-950 p-3 shadow-[0_25px_60px_-20px_rgba(15,23,42,0.55)] ring-1 ring-zinc-800">
                    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[0.7rem] bg-white dark:bg-zinc-900">
                      <div className="scrollbar-brand min-h-0 flex-1 overflow-y-auto overscroll-contain">
                        <MenuView menu={preview} locale={locale} copy={publicCopy} />
                      </div>
                    </div>
                    <div aria-hidden="true" className="mt-2 flex shrink-0 justify-center">
                      <span className="size-1.5 rounded-full bg-zinc-600" />
                    </div>
                  </div>
                  {/* Stand + base */}
                  <div aria-hidden="true" className="flex w-full flex-col items-center">
                    <div className="h-8 w-16 bg-gradient-to-b from-zinc-500 to-zinc-700 dark:from-zinc-600 dark:to-zinc-800" />
                    <div className="h-2 w-40 rounded-full bg-zinc-700 shadow-md dark:bg-zinc-600" />
                    <div className="h-1.5 w-48 rounded-b-xl bg-zinc-800 dark:bg-zinc-700" />
                  </div>
                </div>
              )}
              </div>
            </div>
          </section>
        </div>
      </form>
      <dialog
        ref={dialogRef}
        aria-labelledby="discard-title"
        onClose={() => setConfirming(false)}
        className="w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-5 text-zinc-900 backdrop:bg-black/50 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <h2 id="discard-title" className="text-lg font-semibold">{copy.discardTitle}</h2>
        <p className="mt-2 text-sm">{copy.discardDescription}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setConfirming(false)} className="h-10 rounded-full bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
            {copy.stay}
          </button>
          <Link href={backHref} className="inline-flex h-10 items-center rounded-full border border-zinc-300 px-4 text-sm font-medium dark:border-zinc-700">
            {copy.discardConfirm}
          </Link>
        </div>
      </dialog>
      <dialog
        ref={planRef}
        aria-labelledby="plan-style-title"
        onClose={() => setPlanLocked(false)}
        className="fixed top-1/2 left-1/2 m-0 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-line bg-surface p-6 text-center text-foreground shadow-[var(--shadow-card)] backdrop:bg-slate-950/50"
      >
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <Crown className="size-6" aria-hidden="true" />
        </span>
        <h2 id="plan-style-title" className="mt-4 text-lg font-semibold">{copy.planTitle}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{copy.planBody}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setPlanLocked(false)} className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium">
            {copy.stay}
          </button>
          <Link href={`/${locale}/dashboard/billing`} className="inline-flex h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover">
            {copy.changePlan}
          </Link>
        </div>
      </dialog>
    </div>
  );
}

function ColorField({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const [previous, setPrevious] = useState(value);
  if (value !== previous) {
    setPrevious(value);
    setText(value);
  }
  const invalid = !/^#[0-9A-Fa-f]{6}$/.test(text);

  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" name={name} value={value} onChange={(event) => onChange(event.target.value.toLowerCase())} className="h-10 w-14 bg-transparent" />
        <input
          value={text}
          aria-label={label}
          aria-invalid={invalid}
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            if (/^#[0-9A-Fa-f]{6}$/.test(next)) {
              onChange(next.toLowerCase());
            }
          }}
          className="h-10 w-full rounded-lg border border-zinc-300 px-3 font-mono uppercase dark:border-zinc-700 dark:bg-zinc-950"
        />
      </span>
    </label>
  );
}

function Choice<T extends string>({
  label,
  name,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  name: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <Select
        name={name}
        value={value}
        onValueChange={(next) => onChange(next as T)}
        options={options.map((option) => ({ value: option, label: labels[option] }))}
        className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
    </div>
  );
}

function sameAppearance(left: MenuAppearance, right: MenuAppearance) {
  return (Object.keys(left) as (keyof MenuAppearance)[]).every((key) => left[key] === right[key]);
}

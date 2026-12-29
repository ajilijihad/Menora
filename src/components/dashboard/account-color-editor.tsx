"use client";

import { Palette } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Notice } from "@/components/auth/notice";
import { BrandColorField } from "@/components/business/brand-color-field";
import { applyBrandColor, clearStoredAccountColor, parseBrandColor } from "@/lib/businesses/brand-color";
import {
  applyDashboardAppearance,
  clearStoredAppearance,
  dashboardBackgroundPresets,
  dashboardFontSizes,
  dashboardFonts,
  defaultDashboardAppearance,
  defaultDashboardBackground,
  readStoredAppearance,
  storeAppearanceField,
  type DashboardFont,
  type DashboardFontSize,
} from "@/lib/dashboard/appearance";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { Locale } from "@/lib/i18n/locales";
import { updateAccountColorAction } from "@/modules/auth/actions";

const fontLabels: Record<DashboardFont, string> = {
  plex: "Plex",
  noto: "Noto",
  cairo: "Cairo",
  tajawal: "Tajawal",
};

export function AccountColorEditor({
  locale,
  copy,
  accountId,
  color,
  defaultColor,
  background,
  font,
  fontSize,
}: {
  locale: Locale;
  copy: DashboardCopy;
  accountId: string;
  color: string;
  defaultColor: string;
  background: string | null;
  font: DashboardFont;
  fontSize: DashboardFontSize;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<number | null>(null);
  const latestAppearance = useRef({
    color,
    background: background,
    font,
    fontSize,
  });
  const [open, setOpen] = useState(false);
  const [brandColor, setBrandColor] = useState(color);
  const [backgroundColor, setBackgroundColor] = useState(background ?? defaultDashboardBackground);
  const [backgroundCustomized, setBackgroundCustomized] = useState(Boolean(background));
  const [chosenFont, setChosenFont] = useState(font);
  const [chosenSize, setChosenSize] = useState(fontSize);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const stored = readStoredAppearance(accountId);
    if (stored.background) {
      setBackgroundColor(stored.background);
      setBackgroundCustomized(true);
    }
    if (stored.font) setChosenFont(stored.font);
    if (stored.fontSize) setChosenSize(stored.fontSize);
  }, [accountId]);

  useEffect(() => {
    latestAppearance.current = {
      color: brandColor,
      background: backgroundCustomized ? backgroundColor : null,
      font: chosenFont,
      fontSize: chosenSize,
    };
  }, [backgroundColor, backgroundCustomized, brandColor, chosenFont, chosenSize]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, []);

  async function persist(next: {
    color: string;
    background: string;
    font: DashboardFont;
    fontSize: DashboardFontSize;
  }) {
    setPending(true);
    setFailed(false);
    const formData = new FormData();
    formData.set("locale", locale);
    formData.set("dashboardColor", next.color);
    formData.set("dashboardBackground", next.background);
    formData.set("dashboardFont", next.font);
    formData.set("dashboardFontSize", next.fontSize);
    try {
      const result = await updateAccountColorAction(formData);
      setFailed(!result.ok);
    } finally {
      setPending(false);
      applyBrandColor(latestAppearance.current.color);
      applyDashboardAppearance({
        background: latestAppearance.current.background,
        font: latestAppearance.current.font,
        fontSize: latestAppearance.current.fontSize,
      });
    }
  }

  function queueSave(next: {
    color: string;
    background: string;
    font: DashboardFont;
    fontSize: DashboardFontSize;
  }) {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void persist(next);
    }, 280);
  }

  function savedBackground(customized: boolean, value: string) {
    return customized ? value : "";
  }

  function rememberAppearance(next: {
    color: string;
    background: string | null;
    font: DashboardFont;
    fontSize: DashboardFontSize;
  }) {
    latestAppearance.current = next;
  }

  function chooseBackground(value: string) {
    const next = parseBrandColor(value);
    if (!next) return;
    rememberAppearance({ color: brandColor, background: next, font: chosenFont, fontSize: chosenSize });
    setBackgroundColor(next);
    setBackgroundCustomized(true);
    storeAppearanceField(accountId, "background", next);
    applyDashboardAppearance({ background: next, font: chosenFont, fontSize: chosenSize });
    queueSave({ color: brandColor, background: next, font: chosenFont, fontSize: chosenSize });
  }

  function chooseFont(next: DashboardFont) {
    rememberAppearance({
      color: brandColor,
      background: backgroundCustomized ? backgroundColor : null,
      font: next,
      fontSize: chosenSize,
    });
    setChosenFont(next);
    storeAppearanceField(accountId, "font", next);
    applyDashboardAppearance({
      background: backgroundCustomized ? backgroundColor : null,
      font: next,
      fontSize: chosenSize,
    });
    void persist({
      color: brandColor,
      background: savedBackground(backgroundCustomized, backgroundColor),
      font: next,
      fontSize: chosenSize,
    });
  }

  function chooseSize(next: DashboardFontSize) {
    rememberAppearance({
      color: brandColor,
      background: backgroundCustomized ? backgroundColor : null,
      font: chosenFont,
      fontSize: next,
    });
    setChosenSize(next);
    storeAppearanceField(accountId, "fontSize", next);
    applyDashboardAppearance({
      background: backgroundCustomized ? backgroundColor : null,
      font: chosenFont,
      fontSize: next,
    });
    void persist({
      color: brandColor,
      background: savedBackground(backgroundCustomized, backgroundColor),
      font: chosenFont,
      fontSize: next,
    });
  }

  function resetAppearance() {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    const nextColor = parseBrandColor(defaultColor) ?? defaultColor;
    rememberAppearance({
      color: nextColor,
      background: null,
      font: defaultDashboardAppearance.font,
      fontSize: defaultDashboardAppearance.fontSize,
    });
    clearStoredAccountColor(accountId);
    clearStoredAppearance(accountId);
    setBrandColor(nextColor);
    setBackgroundColor(defaultDashboardBackground);
    setBackgroundCustomized(false);
    setChosenFont(defaultDashboardAppearance.font);
    setChosenSize(defaultDashboardAppearance.fontSize);
    applyBrandColor(nextColor);
    applyDashboardAppearance({
      background: null,
      font: defaultDashboardAppearance.font,
      fontSize: defaultDashboardAppearance.fontSize,
    });
    const formData = new FormData();
    formData.set("locale", locale);
    formData.set("resetAppearance", "1");
    setPending(true);
    setFailed(false);
    void updateAccountColorAction(formData).then((result) => {
      setFailed(!result.ok);
      setPending(false);
      applyBrandColor(nextColor);
      applyDashboardAppearance({
        background: null,
        font: defaultDashboardAppearance.font,
        fontSize: defaultDashboardAppearance.fontSize,
      });
    });
  }

  const sizeLabels: Record<DashboardFontSize, string> = {
    small: copy.fontSizeSmall,
    medium: copy.fontSizeMedium,
    large: copy.fontSizeLarge,
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={copy.colorTitle}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={copy.colorTitle}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-foreground hover:bg-surface-muted"
      >
        <Palette className="size-4" aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={copy.colorTitle}
          className="absolute end-0 top-[calc(100%+0.5rem)] z-50 max-h-[min(80dvh,36rem)] w-[min(calc(100vw-1.5rem),22rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] max-sm:fixed max-sm:inset-x-3 max-sm:top-[4.75rem] max-sm:end-3 max-sm:w-auto sm:p-4"
        >
          <p className="text-sm font-semibold">{copy.colorTitle}</p>
          <p className="mt-1 text-xs leading-5 text-muted">{copy.colorHint}</p>
          {failed ? (
            <div className="mt-3">
              <Notice tone="error">{copy.colorFailed}</Notice>
            </div>
          ) : null}

          <div className="mt-3 flex flex-col gap-4" aria-busy={pending}>
            <section>
              <p className="mb-2 text-xs font-semibold text-muted">{copy.colorMain}</p>
              <BrandColorField
                accountId={accountId}
                value={brandColor}
                customLabel={copy.colorCustom}
                compact
                onChange={setBrandColor}
                onSelect={(next) => {
                  rememberAppearance({
                    color: next,
                    background: backgroundCustomized ? backgroundColor : null,
                    font: chosenFont,
                    fontSize: chosenSize,
                  });
                  setBrandColor(next);
                  queueSave({
                    color: next,
                    background: savedBackground(backgroundCustomized, backgroundColor),
                    font: chosenFont,
                    fontSize: chosenSize,
                  });
                }}
              />
            </section>

            <section>
              <p className="mb-2 text-xs font-semibold text-muted">{copy.backgroundTitle}</p>
              <div className="flex flex-nowrap items-center justify-between gap-1">
                {dashboardBackgroundPresets.map((preset) => {
                  const selected = backgroundColor === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      aria-label={preset}
                      aria-pressed={selected}
                      onClick={() => chooseBackground(preset)}
                      className={`size-7 shrink-0 rounded-full border-2 shadow-sm transition sm:size-8 ${selected ? "scale-105 border-foreground" : "border-black/20"}`}
                      style={{ backgroundColor: preset }}
                    />
                  );
                })}
              </div>
              <label className="mt-2 flex max-w-full flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                <input
                  type="color"
                  value={backgroundColor}
                  aria-label={copy.backgroundCustom}
                  onChange={(event) => chooseBackground(event.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-xl border border-line bg-surface p-1"
                />
                <span>{copy.backgroundCustom}</span>
                <span className="font-mono text-xs text-muted" dir="ltr">{backgroundColor}</span>
              </label>
            </section>

            <section>
              <p className="mb-2 text-xs font-semibold text-muted">{copy.fontSizeTitle}</p>
              <div className="grid grid-cols-3 gap-1.5">
                {dashboardFontSizes.map((size) => {
                  const selected = chosenSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => chooseSize(size)}
                      className={`h-9 rounded-full border text-xs font-semibold sm:text-sm ${
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-surface text-foreground hover:bg-surface-muted"
                      }`}
                    >
                      {sizeLabels[size]}
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <p className="mb-2 text-xs font-semibold text-muted">{copy.fontTitle}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {dashboardFonts.map((item) => {
                  const selected = chosenFont === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => chooseFont(item)}
                      className={`h-10 rounded-xl border px-2 text-sm font-semibold ${
                        selected
                          ? "border-brand bg-brand/10 text-brand"
                          : "border-line bg-surface text-foreground hover:bg-surface-muted"
                      }`}
                      style={{
                        fontFamily:
                          item === "plex"
                            ? "var(--font-plex), sans-serif"
                            : item === "noto"
                              ? "var(--font-noto-arabic), sans-serif"
                              : item === "cairo"
                                ? "var(--font-cairo), sans-serif"
                                : "var(--font-tajawal), sans-serif",
                      }}
                    >
                      {fontLabels[item]}
                    </button>
                  );
                })}
              </div>
            </section>

            <button
              type="button"
              onClick={resetAppearance}
              disabled={pending}
              className="inline-flex h-10 w-full items-center justify-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copy.appearanceReset}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

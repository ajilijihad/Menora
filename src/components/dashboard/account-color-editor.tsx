"use client";

import { Palette, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Notice } from "@/components/auth/notice";
import { BrandColorField } from "@/components/business/brand-color-field";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { Locale } from "@/lib/i18n/locales";
import { updateAccountColorAction } from "@/modules/auth/actions";

export function AccountColorEditor({
  locale,
  copy,
  accountId,
  color,
}: {
  locale: Locale;
  copy: DashboardCopy;
  accountId: string;
  color: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [brandColor, setBrandColor] = useState(color);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<"saved" | "failed" | null>(null);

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

  async function save(formData: FormData) {
    setPending(true);
    setNotice(null);
    try {
      const result = await updateAccountColorAction(formData);
      setNotice(result.ok ? "saved" : "failed");
    } finally {
      setPending(false);
    }
  }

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
          className="absolute end-0 top-[calc(100%+0.5rem)] z-50 w-[min(calc(100vw-1.5rem),20rem)] rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] max-sm:fixed max-sm:inset-x-3 max-sm:top-[4.75rem] max-sm:end-3 max-sm:w-auto sm:p-4"
        >
          <p className="text-sm font-semibold">{copy.colorTitle}</p>
          <p className="mt-1 text-xs leading-5 text-muted">{copy.colorHint}</p>
          {notice === "saved" ? (
            <div className="mt-3">
              <Notice tone="success">{copy.colorSaved}</Notice>
            </div>
          ) : null}
          {notice === "failed" ? (
            <div className="mt-3">
              <Notice tone="error">{copy.colorFailed}</Notice>
            </div>
          ) : null}
          <form action={save} className="mt-3 flex flex-col gap-3" aria-busy={pending}>
            <input type="hidden" name="locale" value={locale} />
            <BrandColorField
              accountId={accountId}
              value={brandColor}
              customLabel={copy.colorCustom}
              compact
              onChange={setBrandColor}
              onSelect={setBrandColor}
            />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="size-4" aria-hidden="true" />
              {pending ? copy.colorSaving : copy.colorSave}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

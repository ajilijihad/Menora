"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { ThemePreview } from "@/components/menu/theme-preview";
import type { MenuTheme } from "@/lib/menus/appearance";

type ThemePickerProps = {
  themes: readonly MenuTheme[];
  names: Record<MenuTheme, string>;
  /** Theme currently published on the public menu. */
  savedTheme: MenuTheme;
  /** Theme shown in the live preview. */
  draftTheme: MenuTheme;
  canEdit: boolean;
  pending: boolean;
  label: string;
  previewLabel: string;
  applyLabel: string;
  allowed: readonly MenuTheme[];
  onPreview: (theme: MenuTheme) => void;
  onLocked: () => void;
};

function Thumb({ theme }: { theme: MenuTheme }) {
  return (
    <div dir="ltr" className="h-14 w-20 shrink-0 overflow-hidden rounded-lg">
      <div className="w-40 origin-top-left scale-50">
        <ThemePreview theme={theme} />
      </div>
    </div>
  );
}

export function ThemePicker({
  themes,
  names,
  savedTheme,
  draftTheme,
  canEdit,
  pending,
  label,
  previewLabel,
  applyLabel,
  allowed,
  onPreview,
  onLocked,
}: ThemePickerProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [trackedSaved, setTrackedSaved] = useState(savedTheme);

  // Close the list once a new theme has been applied.
  if (trackedSaved !== savedTheme) {
    setTrackedSaved(savedTheme);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full items-center gap-3 rounded-2xl border bg-surface p-2.5 text-start transition ${
          open ? "border-brand ring-2 ring-brand/30" : "border-line hover:bg-surface-muted"
        }`}
      >
        <Thumb theme={draftTheme} />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{names[draftTheme]}</span>
        {draftTheme === savedTheme ? <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" /> : null}
        <ChevronDown className={`size-4 shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute start-0 top-full z-30 mt-2 max-h-[70vh] w-[min(30rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-[var(--shadow-card)]"
        >
          {themes.map((theme) => {
            const isSaved = savedTheme === theme;
            const isPreviewing = draftTheme === theme;
            return (
              <li
                key={theme}
                role="option"
                aria-selected={isSaved}
                className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl p-2 ${isPreviewing ? "bg-brand/10" : "hover:bg-surface-muted"}`}
              >
                <Thumb theme={theme} />
                <span className="flex min-w-0 flex-1 basis-24 items-center gap-1.5 text-sm font-semibold">
                  <span className="truncate">{names[theme]}</span>
                  {isSaved ? <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" /> : null}
                </span>
                <span className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => onPreview(theme)}
                    className="h-10 rounded-full border border-line px-3 text-xs font-semibold hover:bg-surface"
                  >
                    {previewLabel}
                  </button>
                  {canEdit ? (
                    allowed.includes(theme) ? (
                      <button
                        type="submit"
                        name="applyTheme"
                        value={theme}
                        disabled={pending}
                        className="h-10 rounded-full bg-brand px-3 text-xs font-semibold text-white disabled:opacity-60"
                      >
                        {applyLabel}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onLocked}
                        className="h-10 rounded-full bg-brand px-3 text-xs font-semibold text-white"
                      >
                        {applyLabel}
                      </button>
                    )
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

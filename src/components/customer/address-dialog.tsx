"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

const MENU_VAR_KEYS = [
  "--menu-primary",
  "--menu-secondary",
  "--menu-bg",
  "--menu-card",
  "--menu-text",
  "--menu-on-primary",
  "--menu-radius",
] as const;

function readMenuTheme(from: Element | null): CSSProperties {
  const host = from?.closest("[data-customer-app], [data-menu-theme]") ?? document.documentElement;
  const styles = getComputedStyle(host);
  const style: Record<string, string> = {};
  for (const key of MENU_VAR_KEYS) {
    const value = styles.getPropertyValue(key).trim() || getComputedStyle(document.documentElement).getPropertyValue(key).trim();
    if (value) style[key] = value;
  }
  return style as CSSProperties;
}

export function AddressDialog({
  title,
  closeLabel,
  trigger,
  triggerLabel,
  triggerClassName,
  children,
}: {
  title: string;
  closeLabel: string;
  trigger?: ReactNode;
  triggerLabel?: string;
  triggerClassName?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [themeStyle, setThemeStyle] = useState<CSSProperties>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setThemeStyle(readMenuTheme(triggerRef.current));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const dialog =
    open && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-4 md:items-center md:p-6"
            data-address-dialog=""
            style={themeStyle}
          >
            <button type="button" aria-label={closeLabel} className="absolute inset-0 cursor-default" onClick={() => setOpen(false)} />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl bg-[var(--menu-bg)] p-5 text-[var(--menu-text)] shadow-[0_18px_50px_rgba(15,23,42,0.22)] md:max-h-none md:max-w-3xl md:overflow-visible md:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 id={titleId} className="text-base font-semibold">
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={closeLabel}
                  className="grid size-10 place-items-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] text-[var(--menu-primary)]"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="mt-4">{children}</div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setThemeStyle(readMenuTheme(triggerRef.current));
          setOpen(true);
        }}
        aria-label={triggerLabel ?? title}
        className={
          triggerClassName
          ?? "mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)]"
        }
      >
        {trigger ?? title}
      </button>
      {dialog}
    </>
  );
}

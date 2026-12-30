"use client";

import { X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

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
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={triggerLabel ?? title}
        className={
          triggerClassName
          ?? "mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)]"
        }
      >
        {trigger ?? title}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button type="button" aria-label={closeLabel} className="absolute inset-0 cursor-default" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl bg-[var(--menu-bg)] p-5 text-[var(--menu-text)] shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id={titleId} className="text-base font-semibold">{title}</h2>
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
        </div>
      ) : null}
    </>
  );
}

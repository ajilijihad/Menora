"use client";

import { X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export function AddressDialog({
  title,
  closeLabel,
  children,
}: {
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#f5c518] text-sm font-bold text-black"
      >
        {title}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button type="button" aria-label={closeLabel} className="absolute inset-0 cursor-default" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id={titleId} className="text-base font-semibold">{title}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={closeLabel}
                className="grid size-10 place-items-center rounded-full bg-[#f5f5f5]"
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

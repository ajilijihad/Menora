"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";

export function CouponDialog({
  title,
  closeLabel,
  closeHref,
  children,
}: {
  title: string;
  closeLabel: string;
  closeHref: string;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
      <Link href={closeHref} aria-label={closeLabel} className="absolute inset-0 cursor-default" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <Link
            href={closeHref}
            aria-label={closeLabel}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
          >
            <X className="size-4" />
          </Link>
        </div>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto pe-1">{children}</div>
      </div>
    </div>
  );
}

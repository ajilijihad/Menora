"use client";

import { X } from "lucide-react";
import { useState, type ReactNode } from "react";

type NoticeProps = {
  tone: "error" | "success";
  children: ReactNode;
  closeLabel?: string;
};

export function Notice({ tone, children, closeLabel = "Close" }: NoticeProps) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  const className =
    tone === "error"
      ? "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
      : "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200";

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 ${className}`}
    >
      <div className="min-w-0 flex-1 pt-0.5">{children}</div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label={closeLabel}
        className="shrink-0 rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

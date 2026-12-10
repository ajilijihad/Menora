"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

export function HrSubmitButton({
  idleLabel,
  pendingLabel,
  disabled = false,
  tone = "brand",
}: {
  idleLabel: string;
  pendingLabel: string;
  disabled?: boolean;
  tone?: "brand" | "danger" | "muted";
}) {
  const { pending } = useFormStatus();
  const className =
    tone === "danger"
      ? "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-red-700 px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
      : tone === "muted"
        ? "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line px-4 text-sm font-medium transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        : "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <button type="submit" disabled={pending || disabled} aria-busy={pending} className={className}>
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}

"use client";

import { Ban, Eye, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { suspendBusinessFormAction } from "@/modules/admin/actions";

type BusinessSuspensionEyeProps = {
  locale: string;
  businessId: string;
  businessName: string;
  suspended: boolean;
  openLabel: string;
  suspendTitle: string;
  suspendBody: string;
  suspendConfirm: string;
  reactivateTitle: string;
  reactivateBody: string;
  reactivateConfirm: string;
  cancelLabel: string;
};

function ConfirmButton({ label, suspended }: { label: string; suspended: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? (suspended ? <RotateCcw className="me-2 size-4 animate-spin" aria-hidden="true" /> : <Ban className="me-2 size-4" aria-hidden="true" />) : null}
      {label}
    </button>
  );
}

export function BusinessSuspensionEye({
  locale,
  businessId,
  businessName,
  suspended,
  openLabel,
  suspendTitle,
  suspendBody,
  suspendConfirm,
  reactivateTitle,
  reactivateBody,
  reactivateConfirm,
  cancelLabel,
}: BusinessSuspensionEyeProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const title = suspended ? reactivateTitle : suspendTitle;
  const body = suspended ? reactivateBody : suspendBody;
  const confirmLabel = suspended ? reactivateConfirm : suspendConfirm;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={openLabel}
        title={openLabel}
        onClick={() => setOpen(true)}
        className="inline-flex size-10 items-center justify-center rounded-full border border-line text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Eye className="size-4" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        className="fixed top-1/2 left-1/2 m-0 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-line bg-surface p-6 text-center text-foreground shadow-[var(--shadow-card)] backdrop:bg-slate-950/50"
      >
        <span className={`mx-auto inline-flex size-12 items-center justify-center rounded-2xl ${suspended ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"}`}>
          {suspended ? <RotateCcw className="size-6" aria-hidden="true" /> : <Ban className="size-6" aria-hidden="true" />}
        </span>
        <h2 id={titleId} className="mt-4 text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm font-medium text-foreground">{businessName}</p>
        <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
        <form action={suspendBusinessFormAction} className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={businessId} />
          <input type="hidden" name="mode" value={suspended ? "reactivate" : "suspend"} />
          <input type="hidden" name="confirm" value="yes" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-foreground transition hover:bg-surface-muted"
          >
            {cancelLabel}
          </button>
          <ConfirmButton label={confirmLabel} suspended={suspended} />
        </form>
      </dialog>
    </>
  );
}

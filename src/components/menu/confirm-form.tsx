"use client";

import { Loader2 } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

type ConfirmFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  pendingLabel: string;
  triggerLabel: string;
  fields: Record<string, string>;
  triggerClassName?: string;
  trigger?: ReactNode;
};

export function ConfirmForm({
  action,
  title,
  description,
  confirmLabel,
  cancelLabel,
  pendingLabel,
  triggerLabel,
  fields,
  triggerClassName,
  trigger,
}: ConfirmFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        className={
          triggerClassName ??
          "flex min-h-10 w-full items-center rounded-lg px-3 py-2 text-start text-sm font-medium text-red-700 hover:bg-surface-muted dark:text-red-400"
        }
        onClick={() => dialogRef.current?.showModal()}
        aria-label={trigger ? triggerLabel : undefined}
      >
        {trigger ?? triggerLabel}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="fixed left-1/2 top-1/2 z-50 m-0 max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),28rem)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-surface p-0 text-foreground shadow-[var(--shadow-card)] open:flex open:flex-col backdrop:bg-slate-950/45"
      >
        <form action={action} className="flex flex-col gap-4 p-5">
          {Object.entries(fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <h2 id={titleId} className="text-center text-lg font-semibold">
            {title}
          </h2>
          <p className="text-center text-sm leading-6 text-muted">{description}</p>
          <ConfirmActions
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            pendingLabel={pendingLabel}
            onCancel={() => dialogRef.current?.close()}
          />
        </form>
      </dialog>
    </>
  );
}

function ConfirmActions({
  confirmLabel,
  cancelLabel,
  pendingLabel,
  onCancel,
}: {
  confirmLabel: string;
  cancelLabel: string;
  pendingLabel: string;
  onCancel: () => void;
}) {
  const { pending } = useFormStatus();

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="inline-flex h-10 min-w-24 items-center justify-center gap-2 rounded-full bg-red-700 px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? pendingLabel : confirmLabel}
      </button>
      <button
        type="button"
        disabled={pending}
        className="inline-flex h-10 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-foreground transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        onClick={onCancel}
      >
        {cancelLabel}
      </button>
    </div>
  );
}

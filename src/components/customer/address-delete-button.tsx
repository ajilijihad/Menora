"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useId, useRef } from "react";
import { useFormStatus } from "react-dom";

import { deleteCustomerAddressAction } from "@/modules/orders/actions";

export function AddressDeleteButton({
  locale,
  addressId,
  deleteLabel,
  title,
  body,
  confirmLabel,
  cancelLabel,
  pendingLabel,
}: {
  locale: string;
  addressId: string;
  deleteLabel: string;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  pendingLabel: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        aria-label={deleteLabel}
        onClick={() => dialogRef.current?.showModal()}
        className="grid size-10 place-items-center rounded-full bg-[var(--menu-bg)] text-red-600"
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="fixed left-1/2 top-1/2 z-[60] m-0 w-[min(calc(100%-2rem),22rem)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border-0 bg-[var(--menu-bg)] p-0 text-[var(--menu-text)] shadow-[var(--shadow-card)] open:flex open:flex-col backdrop:bg-black/45"
      >
        <form action={deleteCustomerAddressAction} className="flex flex-col gap-4 p-5">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="addressId" value={addressId} />
          <h2 id={titleId} className="text-center text-base font-semibold">
            {title}
          </h2>
          <p className="text-center text-sm leading-6 text-[var(--menu-text)]/65">{body}</p>
          <DeleteConfirmActions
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

function DeleteConfirmActions({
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
    <div className="flex items-center justify-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={onCancel}
        className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-4 text-sm font-semibold text-[var(--menu-primary)] disabled:opacity-50"
      >
        {cancelLabel}
      </button>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? pendingLabel : confirmLabel}
      </button>
    </div>
  );
}

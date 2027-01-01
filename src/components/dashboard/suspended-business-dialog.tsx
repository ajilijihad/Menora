"use client";

import { Ban } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function SuspendedBusinessDialog({
  title,
  body,
  closeLabel,
  homeHref,
}: {
  title: string;
  body: string;
  closeLabel: string;
  homeHref: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const dialog = document.getElementById("suspended-business-dialog");
    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  function close() {
    router.replace(homeHref);
  }

  return (
    <dialog
      id="suspended-business-dialog"
      aria-labelledby="suspended-business-title"
      onClose={close}
      className="fixed top-1/2 left-1/2 m-0 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-line bg-surface p-6 text-center text-foreground shadow-[var(--shadow-card)] backdrop:bg-slate-950/50"
    >
      <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600">
        <Ban className="size-6" aria-hidden="true" />
      </span>
      <h2 id="suspended-business-title" className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
      <button
        type="button"
        onClick={close}
        className="mt-5 inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
      >
        {closeLabel}
      </button>
    </dialog>
  );
}

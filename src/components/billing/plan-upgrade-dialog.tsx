"use client";

import { Crown } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/locales";

type PlanUpgradeMessage = {
  title?: string;
  body?: string;
};

const listeners = new Set<(message: PlanUpgradeMessage) => void>();

export function openPlanUpgrade(message: PlanUpgradeMessage = {}) {
  for (const listener of listeners) {
    listener(message);
  }
}

export function PlanUpgradeDialog({
  locale,
  title,
  body,
  stay,
  changePlan,
}: {
  locale: Locale;
  title: string;
  body: string;
  stay: string;
  changePlan: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState<PlanUpgradeMessage | null>(null);
  const open = message !== null;

  useEffect(() => {
    listeners.add(setMessage);
    return () => {
      listeners.delete(setMessage);
    };
  }, []);

  useEffect(() => {
    if (searchParams.get("notice") === "plan") {
      setMessage({});
    }
  }, [searchParams]);

  useEffect(() => {
    const dialog = document.getElementById("plan-upgrade-dialog");
    if (!(dialog instanceof HTMLDialogElement)) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function close() {
    setMessage(null);
    if (searchParams.get("notice") !== "plan") {
      return;
    }
    const next = new URLSearchParams(searchParams.toString());
    next.delete("notice");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <dialog
      id="plan-upgrade-dialog"
      aria-labelledby="plan-upgrade-title"
      onClose={close}
      className="fixed top-1/2 left-1/2 m-0 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-line bg-surface p-6 text-center text-foreground shadow-[var(--shadow-card)] backdrop:bg-slate-950/50"
    >
      <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        <Crown className="size-6" aria-hidden="true" />
      </span>
      <h2 id="plan-upgrade-title" className="mt-4 text-lg font-semibold">{message?.title ?? title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{message?.body ?? body}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={close} className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium">
          {stay}
        </button>
        <Link href={`/${locale}/dashboard/billing`} className="inline-flex h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover">
          {changePlan}
        </Link>
      </div>
    </dialog>
  );
}

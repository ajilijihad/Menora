"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import type { ReservationsCopy } from "@/lib/i18n/reservations-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { ReservationStatus } from "@/lib/reservations/schema";
import { updateReservationStatusAction } from "@/modules/reservations/actions";
import type { MenuReservationRecord } from "@/modules/reservations/queries";

type Props = {
  locale: Locale;
  businessId: string;
  copy: ReservationsCopy;
  reservations: MenuReservationRecord[];
};

export function ReservationsList({ locale, businessId, copy, reservations }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(reservations);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setItems(reservations);
  }, [reservations]);

  function updateStatus(id: string, status: ReservationStatus) {
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const result = await updateReservationStatusAction({
        businessId,
        reservationId: id,
        status,
      });
      setPendingId(null);
      if (!result.ok) {
        setError(copy.messages[result.message]);
        return;
      }
      setItems((current) =>
        current.map((item) => (item.id === id ? { ...item, status } : item)),
      );
      router.refresh();
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
        <p className="font-semibold">{copy.emptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      ) : null}
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
        {items.map((item) => (
          <li key={item.id} className="space-y-3 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">
                  {copy.code} {item.publicCode}
                  <StatusBadge status={item.status} label={copy.status[item.status]} />
                </p>
                <p className="mt-1 text-sm text-muted">
                  {item.tableLabel ? `${copy.table} ${item.tableLabel} · ` : null}
                  {item.guestName} · {item.guestPhone} · {copy.partySize} {item.partySize}
                  {" · "}
                  {formatDuration(item.durationMinutes, copy)}
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {formatWhen(item.reservedAt, locale)}
                </p>
                {item.customerNote ? (
                  <p className="mt-1 text-xs text-muted">
                    {copy.note}: {item.customerNote}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {item.status === "pending" ? (
                  <ActionButton
                    disabled={pending && pendingId === item.id}
                    onClick={() => updateStatus(item.id, "confirmed")}
                    label={copy.confirm}
                  />
                ) : null}
                {item.status === "confirmed" ? (
                  <ActionButton
                    disabled={pending && pendingId === item.id}
                    onClick={() => updateStatus(item.id, "completed")}
                    label={copy.complete}
                  />
                ) : null}
                {item.status === "pending" || item.status === "confirmed" ? (
                  <ActionButton
                    disabled={pending && pendingId === item.id}
                    onClick={() => updateStatus(item.id, "cancelled")}
                    label={copy.cancel}
                    tone="muted"
                  />
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  tone = "brand",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: "brand" | "muted";
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={
        tone === "brand"
          ? "rounded-xl border border-brand bg-brand/5 px-3 py-2 text-sm font-semibold text-brand disabled:opacity-50"
          : "rounded-xl border border-line px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-muted disabled:opacity-50"
      }
    >
      {label}
    </button>
  );
}

function StatusBadge({ status, label }: { status: ReservationStatus; label: string }) {
  const tone =
    status === "confirmed"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
      : status === "completed"
        ? "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
        : status === "cancelled"
          ? "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300"
          : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300";
  return (
    <span className={`ms-2 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>
      {label}
    </span>
  );
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function formatDuration(minutes: number, copy: ReservationsCopy): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) {
    return copy.durationOption.replace("{hours}", String(hours)).replace("{minutes}", String(mins));
  }
  if (hours > 0) {
    return copy.durationOption.replace("{hours}", String(hours)).replace("{minutes}", "0");
  }
  return copy.durationShort.replace("{minutes}", String(minutes));
}

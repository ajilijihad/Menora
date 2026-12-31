"use client";

import { Armchair, Check, Clock3, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { useFormDirty } from "@/hooks/use-form-dirty";
import type { ReservationsCopy } from "@/lib/i18n/reservations-copy";
import type { Locale } from "@/lib/i18n/locales";
import { reservationMaxDurationOptions } from "@/lib/orders/schema";
import { saveReservationSettingsAction } from "@/modules/reservations/actions";

type Props = {
  locale: Locale;
  businessId: string;
  copy: ReservationsCopy;
  reservationEnabled: boolean;
  reservationMaxDurationMinutes: number;
};

export function ReservationSettingsForm({
  locale,
  businessId,
  copy,
  reservationEnabled,
  reservationMaxDurationMinutes,
}: Props) {
  const formKey = `${reservationEnabled}:${reservationMaxDurationMinutes}`;
  const { dirty, formProps } = useFormDirty(formKey);

  return (
    <section className="overflow-hidden rounded-[1.25rem] border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
          {copy.settingsTitle}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">{copy.settingsDescription}</p>
      </div>

      <form action={saveReservationSettingsAction} className="space-y-4" {...formProps}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={businessId} />

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:items-end">
          <ToggleCard
            name="reservationEnabled"
            defaultChecked={reservationEnabled}
            title={copy.enableReservation}
            hint={copy.enableReservationHint}
            icon={<Armchair className="size-5" />}
          />

          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="mb-3 flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-brand">
                <Clock3 className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-foreground">{copy.reservationMaxDuration}</p>
                <p className="mt-0.5 text-xs text-muted">{copy.reservationMaxDurationHint}</p>
              </div>
            </div>
            <label className="block">
              <select
                name="reservationMaxDurationMinutes"
                defaultValue={String(reservationMaxDurationMinutes)}
                className="h-12 w-full rounded-xl border border-line bg-surface-muted/80 px-3 text-sm font-semibold text-foreground outline-none ring-brand/20 transition focus:border-brand focus:bg-surface focus:ring-2"
              >
                {reservationMaxDurationOptions.map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {formatDurationOption(minutes, locale)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <SaveReservationButton idleLabel={copy.saveSettings} disabled={!dirty} />
        </div>
      </form>
    </section>
  );
}

function SaveReservationButton({ idleLabel, disabled }: { idleLabel: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,var(--brand)_0%,var(--brand-hover)_100%)] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_color-mix(in_oklab,var(--brand)_70%,transparent)] transition hover:brightness-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Check className="size-4" strokeWidth={2.75} />
      )}
      {idleLabel}
    </button>
  );
}

function formatDurationOption(minutes: number, locale: Locale): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (locale === "ar") {
    if (hours > 0 && mins > 0) return `${hours} ساعة و ${mins} دقيقة`;
    if (hours > 0) return hours === 1 ? "ساعة واحدة" : hours === 2 ? "ساعتان" : `${hours} ساعات`;
    return `${mins} دقيقة`;
  }
  if (locale === "fr") {
    if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
    if (hours > 0) return hours === 1 ? "1 heure" : `${hours} heures`;
    return mins === 1 ? "1 minute" : `${mins} minutes`;
  }
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return hours === 1 ? "1 hour" : `${hours} hours`;
  return `${mins} minutes`;
}

function ToggleCard({
  name,
  defaultChecked,
  title,
  hint,
  icon,
}: {
  name: string;
  defaultChecked: boolean;
  title: string;
  hint: string;
  icon: ReactNode;
}) {
  return (
    <label className="group relative flex cursor-pointer flex-col gap-4 rounded-2xl border border-line bg-surface p-4 transition has-[:checked]:border-brand has-[:checked]:bg-[color-mix(in_oklab,var(--brand)_8%,var(--surface))] has-[:checked]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_25%,transparent)]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="sr-only" />
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-surface-muted text-muted transition group-has-[:checked]:bg-[color-mix(in_oklab,var(--brand)_16%,var(--surface))] group-has-[:checked]:text-brand">
          {icon}
        </span>
        <span
          className="relative h-6 w-11 shrink-0 rounded-full bg-line transition group-has-[:checked]:bg-brand after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition group-has-[:checked]:after:translate-x-5 rtl:group-has-[:checked]:after:-translate-x-5"
          aria-hidden="true"
        />
      </div>
      <span className="block">
        <span className="block text-sm font-bold text-foreground">{title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">{hint}</span>
      </span>
    </label>
  );
}

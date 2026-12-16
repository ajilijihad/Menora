"use client";

import {
  Check,
  ChevronDown,
  Clock3,
  Coins,
  Info,
  Loader2,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { useFormDirty } from "@/hooks/use-form-dirty";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { saveOrderingSettingsAction } from "@/modules/orders/actions";
import type { OrderingSettingsRecord } from "@/modules/orders/queries";

type Props = {
  locale: Locale;
  businessId: string;
  copy: OrdersCopy;
  settings: OrderingSettingsRecord;
  deliveryFeeValue: string;
  freeDeliveryMinValue: string;
  currency: string;
  defaultOpen?: boolean;
};

export function OrderingSettingsForm({
  locale,
  businessId,
  copy,
  settings,
  deliveryFeeValue,
  freeDeliveryMinValue,
  currency,
  defaultOpen = false,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const formKey = [
    settings.orderingEnabled,
    settings.deliveryEnabled,
    settings.dineInEnabled,
    deliveryFeeValue,
    freeDeliveryMinValue,
    settings.deliveryEtaMinutes ?? "",
  ].join(":");
  const { dirty, formProps } = useFormDirty(formKey);

  return (
    <section className="overflow-hidden rounded-[1.25rem] border border-line bg-surface shadow-[var(--shadow-card)]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-4 px-5 py-5 text-start transition hover:bg-surface-muted/50 sm:px-6"
      >
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-brand">
            <ShoppingBag className="size-5" strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {copy.settingsTitle}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted">{copy.settingsDescription}</p>
          </div>
        </div>
        <span
          className={`mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition ${
            open ? "bg-brand/10 text-brand" : ""
          }`}
          aria-hidden="true"
        >
          <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open ? (
        <form
          action={saveOrderingSettingsAction}
          className="space-y-5 border-t border-line px-5 pb-5 pt-5 sm:px-6 sm:pb-6"
          {...formProps}
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={businessId} />

          <div className="grid gap-3 md:grid-cols-3">
            <ToggleCard
              name="orderingEnabled"
              defaultChecked={settings.orderingEnabled}
              title={copy.enableOrdering}
              hint={copy.enableOrderingHint}
              icon={<ShoppingCart className="size-5" />}
            />
            <ToggleCard
              name="deliveryEnabled"
              defaultChecked={settings.deliveryEnabled}
              title={copy.enableDelivery}
              hint={copy.enableDeliveryHint}
              icon={<Truck className="size-5" />}
            />
            <ToggleCard
              name="dineInEnabled"
              defaultChecked={settings.dineInEnabled}
              title={copy.enableDineIn}
              hint={copy.enableDineInHint}
              icon={<Store className="size-5" />}
            />
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <FeeCard
              name="deliveryFee"
              title={copy.deliveryFee}
              defaultValue={deliveryFeeValue}
              currency={currency}
              icon={<Coins className="size-5" />}
            />
            <FeeCard
              name="freeDeliveryMin"
              title={copy.freeDeliveryMin}
              hint={copy.freeDeliveryHint}
              defaultValue={freeDeliveryMinValue}
              currency={currency}
              icon={<Tag className="size-5" />}
              showInfo
            />
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
              <div className="mb-3 flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-brand">
                  <Clock3 className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">{copy.deliveryEta}</p>
                  <p className="mt-0.5 text-xs text-muted">{copy.deliveryEtaHint}</p>
                </div>
              </div>
              <label className="relative block">
                <input
                  name="deliveryEtaMinutes"
                  type="number"
                  min={5}
                  max={180}
                  step={1}
                  defaultValue={settings.deliveryEtaMinutes ?? ""}
                  inputMode="numeric"
                  className="h-12 w-full rounded-xl border border-line bg-surface-muted/80 px-3 pe-14 text-sm font-semibold tabular-nums text-foreground outline-none ring-brand/20 transition focus:border-brand focus:bg-surface focus:ring-2"
                />
                <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-semibold uppercase tracking-wide text-muted">
                  min
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <SaveOrderingButton
              idleLabel={copy.saveSettings}
              pendingLabel={copy.savingSettings}
              disabled={!dirty}
            />
          </div>
        </form>
      ) : null}
    </section>
  );
}

function SaveOrderingButton({
  idleLabel,
  pendingLabel,
  disabled,
}: {
  idleLabel: string;
  pendingLabel: string;
  disabled: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,var(--brand)_0%,var(--brand-hover)_100%)] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_color-mix(in_oklab,var(--brand)_70%,transparent)] transition hover:brightness-[1.03] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Check className="size-4" strokeWidth={2.75} aria-hidden="true" />
      )}
      {pending ? pendingLabel : idleLabel}
    </button>
  );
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
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="sr-only"
      />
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

function FeeCard({
  name,
  title,
  hint,
  defaultValue,
  currency,
  icon,
  showInfo,
}: {
  name: string;
  title: string;
  hint?: string;
  defaultValue: string;
  currency: string;
  icon: ReactNode;
  showInfo?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <div className="mb-3 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-brand">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            {title}
            {showInfo ? (
              <span title={hint} className="inline-flex text-muted">
                <Info className="size-3.5" />
              </span>
            ) : null}
          </p>
          {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
        </div>
      </div>
      <label className="relative block">
        <input
          name={name}
          defaultValue={defaultValue}
          inputMode="decimal"
          className="h-12 w-full rounded-xl border border-line bg-surface-muted/80 px-3 pe-14 text-sm font-semibold tabular-nums text-foreground outline-none ring-brand/20 transition focus:border-brand focus:bg-surface focus:ring-2"
        />
        <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-semibold uppercase tracking-wide text-muted">
          {currency}
        </span>
      </label>
    </div>
  );
}


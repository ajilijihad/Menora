"use client";

import { Gift } from "lucide-react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PointsEarnMode } from "@/lib/orders/loyalty";

type Props = {
  copy: OrdersCopy;
  currency: string;
  pointsEnabled: boolean;
  pointsEarnMode: PointsEarnMode;
  pointsPerCurrency: string;
  pointsEarnPerCurrency: string;
  onPointsEnabledChange: (enabled: boolean) => void;
  onEarnModeChange: (mode: PointsEarnMode) => void;
  onPointsPerCurrencyChange: (value: string) => void;
  onPointsEarnPerCurrencyChange: (value: string) => void;
};

export function LoyaltySettingsFields({
  copy,
  currency,
  pointsEnabled,
  pointsEarnMode,
  pointsPerCurrency,
  pointsEarnPerCurrency,
  onPointsEnabledChange,
  onEarnModeChange,
  onPointsPerCurrencyChange,
  onPointsEarnPerCurrencyChange,
}: Props) {
  return (
    <div className="space-y-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-brand">
          <Gift className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">{copy.loyaltyTitle}</p>
          <p className="mt-0.5 text-xs text-muted">{copy.loyaltyDescription}</p>
        </div>
      </div>

      <label className="group relative flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-muted/50 p-3 transition has-[:checked]:border-brand has-[:checked]:bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))]">
        <input
          type="checkbox"
          name="pointsEnabled"
          checked={pointsEnabled}
          onChange={(event) => onPointsEnabledChange(event.target.checked)}
          className="sr-only"
        />
        <span
          className="relative h-6 w-11 shrink-0 rounded-full bg-line transition group-has-[:checked]:bg-brand after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition group-has-[:checked]:after:translate-x-5 rtl:group-has-[:checked]:after:-translate-x-5"
          aria-hidden="true"
        />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">{copy.enablePoints}</span>
          <span className="mt-0.5 block text-xs text-muted">{copy.enablePointsHint}</span>
        </span>
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-foreground">{copy.pointsEarnMode}</legend>
        <p className="text-xs text-muted">{copy.pointsEarnModeHint}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-orange-500/10 has-[:checked]:text-brand">
            <input
              type="radio"
              name="pointsEarnMode"
              value="product"
              checked={pointsEarnMode === "product"}
              onChange={() => onEarnModeChange("product")}
              className="size-4 accent-[var(--brand)]"
            />
            {copy.pointsEarnModeProduct}
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-orange-500/10 has-[:checked]:text-brand">
            <input
              type="radio"
              name="pointsEarnMode"
              value="order_total"
              checked={pointsEarnMode === "order_total"}
              onChange={() => onEarnModeChange("order_total")}
              className="size-4 accent-[var(--brand)]"
            />
            {copy.pointsEarnModeOrderTotal}
          </label>
        </div>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-foreground">
            {copy.pointsPerCurrency.replace("{currency}", currency)}
          </span>
          <span className="block text-xs text-muted">{copy.pointsPerCurrencyHint}</span>
          <input
            name="pointsPerCurrency"
            type="number"
            min={1}
            max={100000}
            step={1}
            value={pointsPerCurrency}
            onChange={(event) => onPointsPerCurrencyChange(event.target.value)}
            inputMode="numeric"
            className="mt-1 h-12 w-full rounded-xl border border-line bg-surface-muted/80 px-3 text-sm font-semibold tabular-nums text-foreground outline-none ring-brand/20 transition focus:border-brand focus:bg-surface focus:ring-2"
          />
        </label>
        {pointsEarnMode === "order_total" ? (
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-foreground">
              {copy.pointsEarnPerCurrency.replace("{currency}", currency)}
            </span>
            <span className="block text-xs text-muted">{copy.pointsEarnPerCurrencyHint}</span>
            <input
              name="pointsEarnPerCurrency"
              type="number"
              min={0}
              max={100000}
              step={1}
              value={pointsEarnPerCurrency}
              onChange={(event) => onPointsEarnPerCurrencyChange(event.target.value)}
              inputMode="numeric"
              className="mt-1 h-12 w-full rounded-xl border border-line bg-surface-muted/80 px-3 text-sm font-semibold tabular-nums text-foreground outline-none ring-brand/20 transition focus:border-brand focus:bg-surface focus:ring-2"
            />
          </label>
        ) : (
          <input type="hidden" name="pointsEarnPerCurrency" value={pointsEarnPerCurrency} />
        )}
      </div>
    </div>
  );
}

"use client";

import { Check, Loader2, Percent, Plus, Receipt, Trash2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import { formatMinor } from "@/lib/menus/money";
import {
  deleteTaxAction,
  saveTaxAction,
  saveTvaSettingsAction,
  toggleTaxAction,
  type BusinessTaxRecord,
} from "@/modules/orders/tax";

type Props = {
  locale: Locale;
  businessId: string;
  currency: string;
  exponent: number;
  copy: OrdersCopy;
  tvaEnabled: boolean;
  tvaRatePercent: number;
  pricesIncludeTva: boolean;
  taxes: BusinessTaxRecord[];
};

const inputClassName =
  "h-11 rounded-xl border border-line bg-surface px-3 text-sm tabular-nums outline-none transition focus:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const primaryButtonClassName =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,var(--brand)_0%,var(--brand-hover)_100%)] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_color-mix(in_oklab,var(--brand)_70%,transparent)] transition hover:brightness-[1.03] disabled:cursor-not-allowed disabled:opacity-70";

function SaveTvaButton({ idleLabel, pendingLabel }: { idleLabel: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={primaryButtonClassName}>
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Check className="size-4" strokeWidth={2.75} aria-hidden="true" />
      )}
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}

export function TaxSettingsEditor({
  locale,
  businessId,
  currency,
  exponent,
  copy,
  tvaEnabled,
  tvaRatePercent,
  pricesIncludeTva,
  taxes,
}: Props) {
  return (
    <div className="space-y-6">
      <form
        action={saveTvaSettingsAction}
        className="space-y-5 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={businessId} />

        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-brand/10 text-brand">
            <Percent className="size-4" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-bold text-foreground">{copy.tvaLine}</h2>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input
            type="checkbox"
            name="tvaEnabled"
            defaultChecked={tvaEnabled}
            className="mt-1 size-4 accent-[var(--brand)]"
          />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">{copy.tvaEnable}</span>
            <span className="mt-0.5 block text-xs text-muted">{copy.tvaEnableHint}</span>
          </span>
        </label>

        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input
            type="checkbox"
            name="pricesIncludeTva"
            defaultChecked={pricesIncludeTva}
            className="mt-1 size-4 accent-[var(--brand)]"
          />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">{copy.pricesIncludeTva}</span>
            <span className="mt-0.5 block text-xs text-muted">{copy.pricesIncludeTvaHint}</span>
          </span>
        </label>

        <label className="flex max-w-xs flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">{copy.tvaRate}</span>
          <input
            name="tvaRatePercent"
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            step={1}
            required
            defaultValue={tvaRatePercent}
            className={inputClassName}
          />
          <span className="text-xs text-muted">{copy.tvaRateHint}</span>
        </label>

        <div className="flex justify-end">
          <SaveTvaButton idleLabel={copy.saveTva} pendingLabel={copy.savingTva} />
        </div>
      </form>

      <section className="space-y-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="flex items-start gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
            <Receipt className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-foreground">{copy.taxExtraTitle}</h2>
            <p className="mt-0.5 text-xs text-muted">{copy.taxExtraHint}</p>
          </div>
        </div>

        <form action={saveTaxAction} className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={businessId} />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">{copy.taxName}</span>
            <input
              name="name"
              required
              maxLength={80}
              placeholder={copy.taxNamePlaceholder}
              className={inputClassName}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">
              {copy.taxAmount} ({currency})
            </span>
            <input
              name="amount"
              required
              inputMode="decimal"
              placeholder={exponent === 0 ? "0" : `0.${"0".repeat(exponent)}`}
              className={inputClassName}
            />
          </label>
          <div className="flex flex-col justify-end gap-2">
            <label className="flex h-11 items-center gap-2 text-sm font-medium text-foreground">
              <input type="checkbox" name="isActive" defaultChecked className="size-4 accent-[var(--brand)]" />
              {copy.taxActive}
            </label>
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" className={primaryButtonClassName}>
              <Plus className="size-4" strokeWidth={2.75} aria-hidden="true" />
              {copy.addTax}
            </button>
          </div>
        </form>

        {taxes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            {copy.emptyTaxes}
          </p>
        ) : (
          <ul className="space-y-3">
            {taxes.map((tax) => (
              <li
                key={tax.id}
                className="rounded-xl border border-line px-4 py-3"
              >
                <form action={saveTaxAction} className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="businessId" value={businessId} />
                  <input type="hidden" name="taxId" value={tax.id} />
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-muted">{copy.taxName}</span>
                    <input
                      name="name"
                      required
                      maxLength={80}
                      defaultValue={tax.name}
                      dir="auto"
                      className={inputClassName}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-muted">
                      {copy.taxAmount} ({currency})
                    </span>
                    <input
                      name="amount"
                      required
                      inputMode="decimal"
                      defaultValue={formatMinor(tax.amountCents, exponent)}
                      className={inputClassName}
                    />
                  </label>
                  <div className="flex flex-col justify-end gap-2">
                    <label className="flex h-11 items-center gap-2 text-sm font-medium text-foreground">
                      <input
                        type="checkbox"
                        name="isActive"
                        defaultChecked={tax.isActive}
                        className="size-4 accent-[var(--brand)]"
                      />
                      {copy.taxActive}
                    </label>
                  </div>
                  <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted">
                      {formatMoney(tax.amountCents, currency, locale) || formatMinor(tax.amountCents, exponent)}
                      {" · "}
                      <span className={tax.isActive ? "font-medium text-emerald-700" : ""}>
                        {tax.isActive ? copy.taxActive : copy.taxDisable}
                      </span>
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      {copy.saveTax}
                    </button>
                  </div>
                </form>
                <div className="mt-2 flex flex-wrap gap-2">
                  <form action={toggleTaxAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="businessId" value={businessId} />
                    <input type="hidden" name="taxId" value={tax.id} />
                    <input type="hidden" name="isActive" value={tax.isActive ? "false" : "true"} />
                    <button type="submit" className="rounded-xl border border-line px-3 py-2 text-sm font-medium">
                      {tax.isActive ? copy.taxDisable : copy.taxEnable}
                    </button>
                  </form>
                  <form action={deleteTaxAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="businessId" value={businessId} />
                    <input type="hidden" name="taxId" value={tax.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-red-600"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      {copy.taxDelete}
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

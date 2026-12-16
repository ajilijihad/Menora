"use client";

import {
  Check,
  Info,
  Loader2,
  Package,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Trash2,
  Truck,
} from "lucide-react";
import { useId, useState, useTransition, type ReactNode } from "react";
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
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm tabular-nums text-foreground outline-none transition focus:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const primaryButtonClassName =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_color-mix(in_oklab,var(--brand)_70%,transparent)] transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-70";

function PendingSubmitButton({
  idleLabel,
  pendingLabel,
  className = primaryButtonClassName,
  icon,
}: {
  idleLabel: string;
  pendingLabel: string;
  className?: string;
  icon?: ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : icon}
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
  tvaEnabled: initialTvaEnabled,
  tvaRatePercent: initialRate,
  pricesIncludeTva: initialPricesInclude,
  taxes,
}: Props) {
  const formId = useId();
  const [saving, startSaving] = useTransition();
  const [tvaEnabled, setTvaEnabled] = useState(initialTvaEnabled);
  const [pricesIncludeTva, setPricesIncludeTva] = useState(initialPricesInclude);
  const [tvaRatePercent, setTvaRatePercent] = useState(String(initialRate));
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const parsedRate = Number.parseInt(String(tvaRatePercent).trim(), 10);
  const dirty =
    tvaEnabled !== initialTvaEnabled
    || pricesIncludeTva !== initialPricesInclude
    || !Number.isFinite(parsedRate)
    || parsedRate !== Math.round(initialRate);

  function resetTvaForm() {
    setTvaEnabled(initialTvaEnabled);
    setPricesIncludeTva(initialPricesInclude);
    setTvaRatePercent(String(initialRate));
  }

  return (
    <div className="space-y-5">
      <form
        id={formId}
        action={(formData) => {
          startSaving(async () => {
            await saveTvaSettingsAction(formData);
          });
        }}
        className="space-y-5"
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={businessId} />
        {tvaEnabled ? <input type="hidden" name="tvaEnabled" value="on" /> : null}
        {pricesIncludeTva ? <input type="hidden" name="pricesIncludeTva" value="on" /> : null}
        <input type="hidden" name="tvaRatePercent" value={tvaRatePercent} />

        <section className="overflow-hidden rounded-[1.35rem] border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground sm:text-lg">{copy.tvaCardTitle}</h2>
              <p className="mt-1 text-sm text-muted">{copy.tvaCardHint}</p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-surface-muted/80 px-3 py-1.5">
              <span className="text-xs font-semibold text-muted sm:text-sm">{copy.tvaEnabledLabel}</span>
              <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
                <input
                  type="checkbox"
                  checked={tvaEnabled}
                  onChange={(event) => setTvaEnabled(event.target.checked)}
                  className="peer sr-only"
                />
                <span className="absolute inset-0 rounded-full bg-line transition peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
                <span className="absolute start-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
              </span>
            </label>
          </div>

          <div className="grid gap-5 px-5 py-5 sm:px-6 lg:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] lg:items-start">
            <VatIllustration label={copy.tvaLine} />

            <div className="space-y-4">
               
              <PeachCheck
                checked={pricesIncludeTva}
                onChange={setPricesIncludeTva}
                title={copy.pricesIncludeTva}
                hint={copy.pricesIncludeTvaHint}
              />

              <div className="grid gap-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:items-start">
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-foreground">{copy.tvaRate}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    step={1}
                    required
                    value={tvaRatePercent}
                    onChange={(event) => setTvaRatePercent(event.target.value)}
                    className={inputClassName}
                  />
                </label>
                <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-3 text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-100 sm:mt-6">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p className="text-xs leading-relaxed sm:text-sm">{copy.tvaRateHint}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </form>

      <section className="overflow-hidden rounded-[1.35rem] border border-line bg-surface shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-foreground sm:text-lg">{copy.taxExtraTitle}</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">{copy.taxExtraHint}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setAdding((value) => !value);
            }}
            className={primaryButtonClassName}
          >
            <Plus className="size-4" strokeWidth={2.75} aria-hidden="true" />
            {copy.addTax}
          </button>
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-6">
          {adding ? (
            <form
              action={saveTaxAction}
              className="grid gap-3 rounded-2xl border border-dashed border-brand/40 bg-[color-mix(in_oklab,var(--brand)_6%,var(--surface))] p-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]"
            >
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
                <PendingSubmitButton
                  idleLabel={copy.addTax}
                  pendingLabel={copy.savingTva}
                  icon={<Plus className="size-4" strokeWidth={2.75} aria-hidden="true" />}
                />
              </div>
            </form>
          ) : null}

          {taxes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              {copy.emptyTaxes}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-line">
              <table className="min-w-full text-sm">
                <thead className="bg-surface-muted/70 text-start text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{copy.taxName}</th>
                    <th className="px-4 py-3 font-semibold">
                      {copy.taxAmount} ({currency})
                    </th>
                    <th className="px-4 py-3 font-semibold">{copy.taxStatus}</th>
                    <th className="px-4 py-3 text-end font-semibold">{copy.taxActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {taxes.map((tax, index) => {
                    const Icon = index % 2 === 0 ? Truck : Package;
                    const editing = editingId === tax.id;
                    return (
                      <tr key={tax.id} className="align-middle">
                        <td className="px-4 py-3" colSpan={editing ? 4 : 1}>
                          {editing ? (
                            <form
                              action={saveTaxAction}
                              className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]"
                            >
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
                              <label className="flex h-11 items-end gap-2 pb-0.5 text-sm font-medium text-foreground">
                                <input
                                  type="checkbox"
                                  name="isActive"
                                  defaultChecked={tax.isActive}
                                  className="size-4 accent-[var(--brand)]"
                                />
                                {copy.taxActive}
                              </label>
                              <div className="flex items-end gap-2">
                                <PendingSubmitButton
                                  idleLabel={copy.saveTax}
                                  pendingLabel={copy.savingTva}
                                  icon={<Check className="size-3.5" aria-hidden="true" />}
                                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-white disabled:opacity-70"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-3 text-sm font-medium hover:bg-surface-muted"
                                >
                                  {copy.taxReset}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="flex items-center gap-3">
                              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_12%,var(--surface))] text-brand">
                                <Icon className="size-4" aria-hidden="true" />
                              </span>
                              <span dir="auto" className="font-semibold text-foreground">
                                {tax.name}
                              </span>
                            </div>
                          )}
                        </td>
                        {editing ? null : (
                          <>
                            <td className="px-4 py-3 font-semibold tabular-nums text-foreground">
                              {formatMoney(tax.amountCents, currency, locale)
                                || `${formatMinor(tax.amountCents, exponent)} ${currency}`}
                            </td>
                            <td className="px-4 py-3">
                              <form action={toggleTaxAction}>
                                <input type="hidden" name="locale" value={locale} />
                                <input type="hidden" name="businessId" value={businessId} />
                                <input type="hidden" name="taxId" value={tax.id} />
                                <input type="hidden" name="isActive" value={tax.isActive ? "false" : "true"} />
                                <button
                                  type="submit"
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                                    tax.isActive
                                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                      : "bg-surface-muted text-muted"
                                  }`}
                                >
                                  <span
                                    className={`size-1.5 rounded-full ${
                                      tax.isActive ? "bg-emerald-500" : "bg-muted"
                                    }`}
                                  />
                                  {tax.isActive ? copy.taxActive : copy.taxInactive}
                                </button>
                              </form>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  title={copy.taxEdit}
                                  aria-label={copy.taxEdit}
                                  onClick={() => {
                                    setAdding(false);
                                    setEditingId(tax.id);
                                  }}
                                  className="grid size-10 place-items-center rounded-xl border border-line text-muted transition hover:bg-surface-muted hover:text-foreground"
                                >
                                  <Pencil className="size-3.5" aria-hidden="true" />
                                </button>
                                <form action={deleteTaxAction}>
                                  <input type="hidden" name="locale" value={locale} />
                                  <input type="hidden" name="businessId" value={businessId} />
                                  <input type="hidden" name="taxId" value={tax.id} />
                                  <button
                                    type="submit"
                                    title={copy.taxDelete}
                                    aria-label={copy.taxDelete}
                                    className="grid size-10 place-items-center rounded-xl border border-line text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/30"
                                  >
                                    <Trash2 className="size-3.5" aria-hidden="true" />
                                  </button>
                                </form>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={resetTvaForm}
          disabled={saving || !dirty}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-foreground transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {copy.taxReset}
        </button>
        <button
          type="submit"
          form={formId}
          disabled={saving || !dirty}
          aria-busy={saving}
          className={`${primaryButtonClassName} disabled:opacity-50`}
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="size-4" strokeWidth={2.75} aria-hidden="true" />
          )}
          {saving ? copy.savingTva : copy.taxSaveChanges}
        </button>
      </div>
    </div>
  );
}

function PeachCheck({
  checked,
  onChange,
  title,
  hint,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  title: string;
  hint: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[color-mix(in_oklab,var(--brand)_22%,transparent)] bg-[color-mix(in_oklab,var(--brand)_8%,var(--surface))] px-4 py-3 transition hover:bg-[color-mix(in_oklab,var(--brand)_12%,var(--surface))]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">{hint}</span>
      </span>
    </label>
  );
}

function VatIllustration({ label }: { label: string }) {
  return (
    <div
      className="relative mx-auto flex h-40 w-full max-w-[11rem] items-center justify-center rounded-2xl bg-[linear-gradient(160deg,color-mix(in_oklab,var(--brand)_16%,var(--surface))_0%,color-mix(in_oklab,var(--brand)_6%,var(--surface))_100%)] lg:mx-0 lg:h-48"
      aria-hidden="true"
    >
      <div className="absolute start-4 top-5 rounded-lg border border-line bg-surface px-2.5 py-2 shadow-sm">
        <div className="mb-1.5 flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-red-400" />
          <span className="size-1.5 rounded-full bg-amber-400" />
          <span className="size-1.5 rounded-full bg-emerald-400" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-10 rounded bg-line" />
          <div className="h-1.5 w-8 rounded bg-line" />
          <div className="h-1.5 w-12 rounded bg-brand/40" />
        </div>
        <div className="mt-2 rounded bg-brand px-1.5 py-0.5 text-[9px] font-bold text-white">{label}</div>
      </div>
      <div className="absolute end-3 bottom-4 grid size-16 place-items-center rounded-2xl bg-brand text-white shadow-[0_12px_24px_-12px_color-mix(in_oklab,var(--brand)_80%,transparent)]">
        <Percent className="size-7" strokeWidth={2.5} />
      </div>
    </div>
  );
}

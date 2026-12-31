"use client";

import { Check, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";

import { LoyaltySettingsFields } from "@/components/orders/loyalty-settings-fields";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PointsEarnMode } from "@/lib/orders/loyalty";
import { saveLoyaltySettingsAction } from "@/modules/orders/actions";
import type { LoyaltyProductRow } from "@/modules/orders/loyalty";

type Props = {
  locale: Locale;
  businessId: string;
  currency: string;
  copy: OrdersCopy;
  pointsEnabled: boolean;
  pointsEarnMode: PointsEarnMode;
  pointsPerCurrency: number;
  pointsEarnPerCurrency: number;
  products: LoyaltyProductRow[];
};

export function LoyaltyEditor({
  locale,
  businessId,
  currency,
  copy,
  pointsEnabled: initialEnabled,
  pointsEarnMode: initialMode,
  pointsPerCurrency: initialPerCurrency,
  pointsEarnPerCurrency: initialEarnPerCurrency,
  products,
}: Props) {
  const [pointsEnabled, setPointsEnabled] = useState(initialEnabled);
  const [earnMode, setEarnMode] = useState<PointsEarnMode>(initialMode);
  const [pointsPerCurrency, setPointsPerCurrency] = useState(String(initialPerCurrency));
  const [pointsEarnPerCurrency, setPointsEarnPerCurrency] = useState(String(initialEarnPerCurrency));
  const initialPointsByProduct = useMemo(
    () => Object.fromEntries(products.map((product) => [product.id, String(product.pointsEarn)])),
    [products],
  );
  const groups = useMemo(() => groupProductsByCategory(products, locale), [locale, products]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(groups[0]?.id ?? "");
  const [pointsByProduct, setPointsByProduct] = useState<Record<string, string>>(initialPointsByProduct);

  const activeGroup = groups.find((group) => group.id === selectedCategoryId) ?? groups[0] ?? null;
  const productIds = products.map((product) => product.id).join(",");

  const parsedPerCurrency = Number.parseInt(pointsPerCurrency.trim(), 10);
  const parsedEarnPerCurrency = Number.parseInt(pointsEarnPerCurrency.trim(), 10);
  const pointsDirty = products.some((product) => {
    const current = Number.parseInt((pointsByProduct[product.id] ?? "0").trim(), 10);
    const initial = Number.parseInt(initialPointsByProduct[product.id] ?? "0", 10);
    return (Number.isFinite(current) ? current : -1) !== (Number.isFinite(initial) ? initial : 0);
  });
  const dirty =
    pointsEnabled !== initialEnabled
    || earnMode !== initialMode
    || !Number.isFinite(parsedPerCurrency)
    || parsedPerCurrency !== Math.round(initialPerCurrency)
    || !Number.isFinite(parsedEarnPerCurrency)
    || parsedEarnPerCurrency !== Math.round(initialEarnPerCurrency)
    || pointsDirty;

  return (
    <form action={saveLoyaltySettingsAction} className="space-y-6">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      <input type="hidden" name="productIds" value={productIds} />

      {Object.entries(pointsByProduct).map(([productId, value]) => (
        <input key={productId} type="hidden" name={`pointsEarn__${productId}`} value={value} />
      ))}

      <LoyaltySettingsFields
        copy={copy}
        currency={currency}
        pointsEnabled={pointsEnabled}
        pointsEarnMode={earnMode}
        pointsPerCurrency={pointsPerCurrency}
        pointsEarnPerCurrency={pointsEarnPerCurrency}
        onPointsEnabledChange={setPointsEnabled}
        onEarnModeChange={setEarnMode}
        onPointsPerCurrencyChange={setPointsPerCurrency}
        onPointsEarnPerCurrencyChange={setPointsEarnPerCurrency}
      />

      {earnMode === "product" ? (
        <section className="space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
          <div>
            <h2 className="text-sm font-bold text-foreground">{copy.pointsProductsTitle}</h2>
            <p className="mt-0.5 text-xs text-muted">{copy.pointsProductsHint}</p>
          </div>

          {products.length === 0 || !activeGroup ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              {copy.pointsProductsEmpty}
            </p>
          ) : (
            <>
              <div className="-mx-1 overflow-x-auto px-1 pb-1">
                <div className="flex w-max min-w-full gap-2">
                  {groups.map((group) => {
                    const selected = group.id === activeGroup.id;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(group.id)}
                        className={`shrink-0 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                          selected
                            ? "border-brand bg-[color-mix(in_oklab,var(--brand)_12%,var(--surface))] text-brand"
                            : "border-line bg-surface text-foreground hover:border-brand/40"
                        }`}
                      >
                        {group.name}
                        <span className="ms-1.5 text-xs font-medium opacity-70">{group.products.length}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-line">
                <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-3 border-b border-line bg-surface-muted/50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <span>{copy.pointsProductColumn}</span>
                  <span className="text-end">{copy.pointsPointsColumn}</span>
                </div>
                <ul className="divide-y divide-line">
                  {activeGroup.products.map((product) => {
                    const name =
                      locale === "ar" && product.nameAr?.trim()
                        ? product.nameAr
                        : locale === "fr" && product.nameFr?.trim()
                          ? product.nameFr
                          : product.name;
                    return (
                      <li
                        key={product.id}
                        className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-3 px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{name}</p>
                          {!product.isPublished ? (
                            <p className="mt-0.5 text-xs text-muted">
                              {locale === "ar" ? "مسودة" : locale === "fr" ? "Brouillon" : "Draft"}
                            </p>
                          ) : null}
                        </div>
                        <input
                          type="number"
                          min={0}
                          max={1000000}
                          step={1}
                          value={pointsByProduct[product.id] ?? "0"}
                          inputMode="numeric"
                          onChange={(event) => {
                            const next = event.target.value;
                            setPointsByProduct((current) => ({
                              ...current,
                              [product.id]: next,
                            }));
                          }}
                          className="h-10 w-full rounded-xl border border-line bg-surface-muted/80 px-3 text-end text-sm font-semibold tabular-nums text-foreground outline-none ring-brand/20 transition focus:border-brand focus:bg-surface focus:ring-2"
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          )}
        </section>
      ) : null}

      <div className="flex justify-end">
        <SaveLoyaltyButton
          idleLabel={copy.saveLoyalty}
          pendingLabel={copy.savingLoyalty}
          disabled={!dirty}
        />
      </div>
    </form>
  );
}

function SaveLoyaltyButton({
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

function groupProductsByCategory(products: LoyaltyProductRow[], locale: Locale) {
  const groups: Array<{ id: string; name: string; products: LoyaltyProductRow[] }> = [];
  const indexById = new Map<string, number>();

  for (const product of products) {
    const existing = indexById.get(product.categoryId);
    if (existing === undefined) {
      const name =
        locale === "ar" && product.categoryNameAr?.trim()
          ? product.categoryNameAr
          : locale === "fr" && product.categoryNameFr?.trim()
            ? product.categoryNameFr
            : product.categoryName?.trim() || (locale === "ar" ? "بدون قسم" : locale === "fr" ? "Sans catégorie" : "Uncategorized");
      indexById.set(product.categoryId, groups.length);
      groups.push({ id: product.categoryId, name, products: [product] });
      continue;
    }
    groups[existing]?.products.push(product);
  }

  return groups;
}

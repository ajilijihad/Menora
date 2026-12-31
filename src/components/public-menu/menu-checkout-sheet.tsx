"use client";

import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import {
  Banknote,
  Check,
  ClipboardList,
  Clock3,
  Loader2,
  MapPin,
  Pencil,
  ShoppingBag,
  Store,
  Bike,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import type { PublicMenu } from "@/lib/menus/public-menu";
import {
  earnPointsFromOrderTotal,
  earnPointsFromProducts,
  maxRedeemablePoints,
  pointsToDiscountCents,
} from "@/lib/orders/loyalty";
import { deliveryFeeForSubtotal, type OrderFulfillment } from "@/lib/orders/schema";
import { reservationDurationOptions } from "@/lib/reservations/schema";
import {
  getLoyaltyBalanceAction,
  listOrderingTablesAction,
  placeMenuOrderAction,
} from "@/modules/orders/actions";
import type { CustomerAddressRecord, PublicOrderingTable } from "@/modules/orders/queries";
import { getReservedTableIdsAction } from "@/modules/reservations/actions";

import { cartTaxBreakdown } from "./menu-ordering-utils";

export type CheckoutLine = {
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  priceMinor: number;
  quantity: number;
};

type Props = {
  menu: PublicMenu;
  locale: Locale;
  copy: OrdersCopy;
  lines: CheckoutLine[];
  addresses: CustomerAddressRecord[];
  couponCode?: string | null;
  discountCents?: number;
  onClose: () => void;
  onPlaced: (code: string) => void;
};

export function MenuCheckoutSheet({
  menu,
  locale,
  copy,
  lines,
  addresses,
  couponCode = null,
  discountCents = 0,
  onClose,
  onPlaced,
}: Props) {
  const ordering = menu.ordering;
  const defaultFulfillment: OrderFulfillment =
    ordering.dineInEnabled ? "dine_in" : "delivery";
  const durationChoices = useMemo(
    () => reservationDurationOptions(ordering.reservationMaxDurationMinutes),
    [ordering.reservationMaxDurationMinutes],
  );
  const defaultDuration = durationChoices.includes(60)
    ? 60
    : durationChoices[Math.min(1, durationChoices.length - 1)] ?? 30;
  const [fulfillment, setFulfillment] = useState<OrderFulfillment>(defaultFulfillment);
  const [tableId, setTableId] = useState("");
  const [stayDurationMinutes, setStayDurationMinutes] = useState(defaultDuration);
  const [tables, setTables] = useState<PublicOrderingTable[]>([]);
  const [tablesLoading, setTablesLoading] = useState(defaultFulfillment === "dine_in");
  const [reservedLoading, setReservedLoading] = useState(defaultFulfillment === "dine_in");
  const [reservedIds, setReservedIds] = useState<string[]>([]);
  const [addressId, setAddressId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [loyaltyBalance, setLoyaltyBalance] = useState(0);
  const [loyaltyLoading, setLoyaltyLoading] = useState(ordering.pointsEnabled === true);
  const [usePoints, setUsePoints] = useState(false);
  const pointsEnabled = ordering.pointsEnabled === true;
  const pointsPerCurrency = ordering.pointsPerCurrency ?? 10;
  const pointsEarnPerCurrency = ordering.pointsEarnPerCurrency ?? 1;
  const pointsEarnMode = ordering.pointsEarnMode === "product" ? "product" : "order_total";
  const exponent = currencyExponent(menu.currency) ?? 2;
  const dineInReady = fulfillment !== "dine_in" || (!tablesLoading && !reservedLoading);
  const checkoutReady = dineInReady && (!pointsEnabled || !loyaltyLoading);

  useEffect(() => {
    if (!pointsEnabled) {
      setLoyaltyLoading(false);
      return;
    }
    let cancelled = false;
    setLoyaltyLoading(true);
    void getLoyaltyBalanceAction(menu.businessId).then((balance) => {
      if (cancelled) return;
      setLoyaltyBalance(balance);
      setLoyaltyLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [menu.businessId, pointsEnabled]);

  useEffect(() => {
    if (fulfillment !== "dine_in") {
      setTablesLoading(false);
      return;
    }
    let cancelled = false;
    setTablesLoading(true);
    void (async () => {
      try {
        const next = await listOrderingTablesAction(menu.businessId);
        if (cancelled) return;
        setTables(next);
      } finally {
        if (!cancelled) setTablesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fulfillment, menu.businessId]);

  useEffect(() => {
    if (fulfillment !== "dine_in") {
      setReservedIds([]);
      setReservedLoading(false);
      return;
    }
    let cancelled = false;
    setReservedLoading(true);
    void (async () => {
      try {
        const next = await getReservedTableIdsAction({
          businessId: menu.businessId,
          reservedAt: new Date().toISOString(),
          durationMinutes: stayDurationMinutes,
        });
        if (cancelled) return;
        setReservedIds(next);
      } finally {
        if (!cancelled) setReservedLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fulfillment, menu.businessId, stayDurationMinutes]);

  const reservedSet = useMemo(() => new Set(reservedIds), [reservedIds]);

  const tableAreas = useMemo(() => {
    const map = new Map<string, { id: string; name: string; sortOrder: number }>();
    for (const table of tables) {
      if (map.has(table.areaId)) continue;
      map.set(table.areaId, {
        id: table.areaId,
        name: table.areaName,
        sortOrder: table.areaSortOrder,
      });
    }
    return [...map.values()].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.name.localeCompare(b.name);
    });
  }, [tables]);

  const availableTables = useMemo(
    () =>
      tables.map((table) => ({
        ...table,
        blocked: table.occupied || reservedSet.has(table.id),
      })),
    [reservedSet, tables],
  );

  useEffect(() => {
    if (!tableId) return;
    const selected = availableTables.find((table) => table.id === tableId);
    if (!selected || selected.blocked) {
      setTableId("");
    }
  }, [availableTables, tableId]);

  const grossSubtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.priceMinor * line.quantity, 0),
    [lines],
  );
  const {
    netSubtotalMinor: subtotal,
    tvaMinor,
    taxMinor,
    taxes: appliedTaxes,
    pricesIncludeTva,
    tvaEnabled,
  } = useMemo(() => cartTaxBreakdown(menu, lines), [lines, menu]);
  const deliveryFee =
    fulfillment === "delivery"
      ? deliveryFeeForSubtotal(grossSubtotal, ordering.deliveryFeeCents, ordering.freeDeliveryMinCents)
      : 0;
  const discount = Math.min(Math.max(0, discountCents), subtotal);
  const pointsToEarn = useMemo(() => {
    if (!pointsEnabled) return 0;
    if (pointsEarnMode === "product") {
      const byId = new Map(
        menu.categories.flatMap((category) =>
          category.products.map((product) => [product.id, product.pointsEarn ?? 0] as const),
        ),
      );
      return earnPointsFromProducts(
        lines.map((line) => ({
          pointsEarn: byId.get(line.productId) ?? 0,
          quantity: line.quantity,
        })),
      );
    }
    return earnPointsFromOrderTotal(subtotal, pointsEarnPerCurrency, exponent);
  }, [
    exponent,
    lines,
    menu.categories,
    pointsEarnMode,
    pointsEarnPerCurrency,
    pointsEnabled,
    subtotal,
  ]);

  const productsPayable =
    tvaEnabled && pricesIncludeTva ? grossSubtotal : subtotal + tvaMinor;
  const payableBeforePoints = Math.max(
    0,
    productsPayable + deliveryFee + taxMinor - discount,
  );
  const redeemablePoints = useMemo(() => {
    if (!pointsEnabled || !usePoints) return 0;
    return maxRedeemablePoints({
      balance: loyaltyBalance,
      // Points may cover the full payable (products + TVA + taxes + delivery − coupon).
      payableCents: payableBeforePoints,
      pointsPerCurrency,
      exponent,
    });
  }, [
    exponent,
    loyaltyBalance,
    payableBeforePoints,
    pointsEnabled,
    pointsPerCurrency,
    usePoints,
  ]);

  const pointsDiscount = pointsToDiscountCents(redeemablePoints, pointsPerCurrency, exponent);
  const total = Math.max(0, payableBeforePoints - pointsDiscount);
  const bothFulfillments = ordering.dineInEnabled && ordering.deliveryEnabled;
  const dineInSelectionReady =
    fulfillment !== "dine_in"
    || (Boolean(tableId) && availableTables.some((table) => table.id === tableId && !table.blocked));

  function formatDurationLabel(minutes: number) {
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

  return (
    <div className="fixed inset-0 z-[60]" data-menu-theme={menu.appearance.theme === "clean-light" ? "clean-light" : undefined}>
      <button type="button" className="absolute inset-0 bg-black/50" aria-label={copy.checkout} onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-white text-neutral-900 shadow-2xl">
        <div className="relative shrink-0 overflow-hidden bg-[var(--menu-primary)] px-4 pb-5 pt-4 text-[var(--menu-on-primary)]">
          <ShoppingBag
            className="pointer-events-none absolute -end-2 -top-1 size-28 rotate-12 text-white/10"
            aria-hidden="true"
          />
          <button
            type="button"
            aria-label={copy.backToOrders}
            onClick={onClose}
            className="absolute end-3 top-3 grid size-10 place-items-center rounded-full bg-black/20 text-white backdrop-blur-sm"
          >
            <X className="size-4" />
          </button>
          <div className="relative flex items-center gap-3 pe-14">
            <span className="grid size-12 place-items-center rounded-full bg-white text-[var(--menu-primary)] shadow-sm">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold tracking-tight">{copy.checkout}</h2>
              <p className="mt-0.5 text-sm text-white/80">{copy.checkoutSubtitle}</p>
            </div>
          </div>
        </div>

        <div className="scrollbar-menu min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-4">
          <SectionIcon
            icon={<ClipboardList className="size-4" aria-hidden="true" />}
            title={copy.chooseFulfillment}
          >
            <div className={`grid gap-2.5 ${bothFulfillments ? "grid-cols-2" : "grid-cols-1"}`}>
              {ordering.dineInEnabled ? (
                <FulfillmentCard
                  selected={fulfillment === "dine_in"}
                  title={copy.fulfillmentDineIn}
                  hint={copy.fulfillmentDineInHint}
                  icon={<Store className="size-5" aria-hidden="true" />}
                  onSelect={() => setFulfillment("dine_in")}
                />
              ) : null}
              {ordering.deliveryEnabled ? (
                <FulfillmentCard
                  selected={fulfillment === "delivery"}
                  title={copy.fulfillmentDelivery}
                  hint={copy.fulfillmentDeliveryHint}
                  icon={<Bike className="size-5" aria-hidden="true" />}
                  onSelect={() => setFulfillment("delivery")}
                />
              ) : null}
            </div>
          </SectionIcon>

          {!checkoutReady ? (
            <div
              className="mt-8 flex items-center justify-center py-16"
              role="status"
              aria-label={copy.checkoutLoading}
            >
              <Loader2
                className="size-8 animate-spin text-[var(--menu-primary)]"
                aria-hidden="true"
              />
            </div>
          ) : fulfillment === "dine_in" ? (
            <>
              <SectionIcon
                icon={<Clock3 className="size-4" aria-hidden="true" />}
                title={copy.stayDuration}
                className="mt-5"
              >
                <p className="mb-2 text-xs text-neutral-500">{copy.stayDurationHint}</p>
                <label className="block">
                  <select
                    value={stayDurationMinutes}
                    onChange={(event) => setStayDurationMinutes(Number(event.target.value))}
                    className="h-12 w-full rounded-2xl border border-neutral-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-[var(--menu-primary)]"
                  >
                    {durationChoices.map((minutes) => (
                      <option key={minutes} value={minutes}>
                        {formatDurationLabel(minutes)}
                      </option>
                    ))}
                  </select>
                </label>
              </SectionIcon>

              <SectionIcon
                icon={<UtensilsCrossed className="size-4" aria-hidden="true" />}
                title={copy.selectTable}
                className="mt-5"
              >
                {availableTables.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900">
                    {copy.noActiveTables}
                  </p>
                ) : (
                  <label className="block">
                    <select
                      value={tableId}
                      onChange={(event) => setTableId(event.target.value)}
                      className="h-12 w-full rounded-2xl border border-neutral-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-[var(--menu-primary)]"
                      required
                    >
                      <option value="" disabled>
                        {copy.selectTablePlaceholder}
                      </option>
                      {tableAreas.length > 1
                        ? tableAreas.map((area) => (
                            <optgroup key={area.id} label={area.name}>
                              {availableTables
                                .filter((table) => table.areaId === area.id)
                                .map((table) => (
                                  <option key={table.id} value={table.id} disabled={table.blocked}>
                                    {table.label}
                                    {" · "}
                                    {copy.tableSeats.replace("{count}", String(table.seats))}
                                    {table.blocked ? ` · ${copy.tableOccupied}` : ""}
                                  </option>
                                ))}
                            </optgroup>
                          ))
                        : availableTables.map((table) => (
                            <option key={table.id} value={table.id} disabled={table.blocked}>
                              {table.label}
                              {" · "}
                              {copy.tableSeats.replace("{count}", String(table.seats))}
                              {table.blocked ? ` · ${copy.tableOccupied}` : ""}
                            </option>
                          ))}
                    </select>
                  </label>
                )}
              </SectionIcon>
            </>
          ) : (
            <SectionIcon
              icon={<MapPin className="size-4" aria-hidden="true" />}
              title={copy.selectAddress}
              className="mt-5"
            >
              {addresses.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-neutral-200 px-3 py-3 text-sm text-neutral-500">
                  {copy.noAddresses}{" "}
                  <a href={`/${locale}/account/addresses`} className="font-semibold text-[var(--menu-primary)] underline-offset-4 hover:underline">
                    {copy.addAddress}
                  </a>
                </p>
              ) : (
                <ul className="space-y-2">
                  {addresses.map((address) => {
                    const selected = addressId === address.id;
                    return (
                      <li key={address.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setAddressId(address.id)}
                          className={`flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-start transition ${
                            selected
                              ? "border-[var(--menu-primary)] bg-[color-mix(in_srgb,var(--menu-primary)_6%,white)] ring-1 ring-[var(--menu-primary)]"
                              : "border-neutral-200 bg-white hover:border-neutral-300"
                          }`}
                        >
                          <span
                            className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border ${
                              selected
                                ? "border-[var(--menu-primary)] bg-[var(--menu-primary)] text-white"
                                : "border-neutral-300"
                            }`}
                          >
                            {selected ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-neutral-900">{address.label}</span>
                            <span className="mt-0.5 block text-xs text-neutral-500">{address.line1}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </SectionIcon>
          )}

          {checkoutReady ? (
            <>
          <SectionIcon
            icon={<Pencil className="size-4" aria-hidden="true" />}
            title={copy.noteOptional}
            className="mt-5"
          >
            <label className="relative block">
              <Pencil
                className="pointer-events-none absolute start-3 top-3 size-4 text-neutral-400"
                aria-hidden="true"
              />
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder={copy.notePlaceholder}
                className="w-full resize-none rounded-2xl border border-neutral-200 bg-white py-3 pe-3 ps-10 text-sm shadow-sm outline-none placeholder:text-neutral-400 focus:border-[var(--menu-primary)]"
              />
            </label>
          </SectionIcon>

          {pointsEnabled && loyaltyBalance > 0 ? (
            <SectionIcon
              icon={<Banknote className="size-4" aria-hidden="true" />}
              title={copy.pointsRedeemTitle}
              className="mt-5"
            >
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-neutral-200 bg-white px-3 py-3 shadow-sm">
                <input
                  type="checkbox"
                  checked={usePoints}
                  onChange={(event) => setUsePoints(event.target.checked)}
                  className="mt-1 size-4 accent-[var(--menu-primary)]"
                />
                <span className="min-w-0 text-sm">
                  <span className="block font-semibold text-neutral-900">{copy.pointsUseBalance}</span>
                  <span className="mt-0.5 block text-neutral-600">
                    {copy.pointsBalanceLine
                      .replace("{count}", String(loyaltyBalance))
                      .replace(
                        "{money}",
                        formatMoney(
                          pointsToDiscountCents(loyaltyBalance, pointsPerCurrency, exponent),
                          menu.currency,
                          locale,
                        ),
                      )}
                  </span>
                  {usePoints && redeemablePoints > 0 ? (
                    <span className="mt-1 block font-medium text-[var(--menu-primary)]">
                      {copy.pointsRedeemApplied
                        .replace("{count}", String(redeemablePoints))
                        .replace(
                          "{money}",
                          formatMoney(pointsDiscount, menu.currency, locale),
                        )}
                    </span>
                  ) : null}
                </span>
              </label>
            </SectionIcon>
          ) : null}

          <SectionIcon
            icon={<ClipboardList className="size-4" aria-hidden="true" />}
            title={copy.orderSummary}
            className="mt-5"
          >
            <div className="rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,white)] px-4 py-3.5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3 text-neutral-700">
                  <dt>{copy.subtotal}</dt>
                  <dd className="font-medium tabular-nums">{formatMoney(subtotal, menu.currency, locale)}</dd>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between gap-3 text-[var(--menu-primary)]">
                    <dt>
                      {copy.discount}
                      {couponCode ? ` (${couponCode})` : ""}
                    </dt>
                    <dd className="font-semibold tabular-nums">-{formatMoney(discount, menu.currency, locale)}</dd>
                  </div>
                ) : null}
                {tvaEnabled && tvaMinor > 0 ? (
                  <div className="flex justify-between gap-3 text-neutral-700">
                    <dt>
                      {copy.tvaLineWithRate.replace(
                        "{rate}",
                        String(ordering.tvaRatePercent),
                      )}
                    </dt>
                    <dd className="font-medium tabular-nums">
                      +{formatMoney(tvaMinor, menu.currency, locale)}
                    </dd>
                  </div>
                ) : null}
                {appliedTaxes.map((tax) => (
                  <div key={tax.id} className="flex justify-between gap-3 text-neutral-700">
                    <dt dir="auto">{tax.name}</dt>
                    <dd className="font-medium tabular-nums">
                      +{formatMoney(tax.amountCents, menu.currency, locale)}
                    </dd>
                  </div>
                ))}
                {fulfillment === "delivery" ? (
                  <div className="flex justify-between gap-3 text-neutral-700">
                    <dt>
                      {deliveryFee === 0 && ordering.freeDeliveryMinCents
                        ? copy.freeDeliveryApplied
                        : copy.delivery}
                    </dt>
                    <dd className="font-medium tabular-nums">
                      {formatMoney(deliveryFee, menu.currency, locale)}
                    </dd>
                  </div>
                ) : null}
                {pointsEnabled && pointsToEarn > 0 ? (
                  <div className="flex justify-between gap-3 text-emerald-700">
                    <dt>{copy.pointsYouWillEarn}</dt>
                    <dd className="font-semibold tabular-nums">
                      {copy.pointsAmount.replace("{count}", String(pointsToEarn))}
                    </dd>
                  </div>
                ) : null}
                {pointsDiscount > 0 ? (
                  <div className="flex justify-between gap-3 text-[var(--menu-primary)]">
                    <dt>{copy.pointsDiscount}</dt>
                    <dd className="font-semibold tabular-nums">
                      -{formatMoney(pointsDiscount, menu.currency, locale)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-end justify-between gap-3 border-t border-[color-mix(in_srgb,var(--menu-primary)_18%,transparent)] pt-2.5">
                  <dt className="text-base font-bold text-neutral-900">{copy.total}</dt>
                  <dd className="text-xl font-extrabold tabular-nums text-[var(--menu-primary)]">
                    {formatMoney(total, menu.currency, locale)}
                  </dd>
                </div>
              </dl>
            </div>
          </SectionIcon>

          <SectionIcon
            icon={<Banknote className="size-4" aria-hidden="true" />}
            title={copy.paymentMethod}
            className="mt-5"
          >
            <div className="flex h-12 items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-3 shadow-sm">
              <span className="grid size-8 place-items-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_10%,white)] text-[var(--menu-primary)]">
                <Banknote className="size-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-neutral-900">{copy.cash}</span>
            </div>
          </SectionIcon>

          {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
            </>
          ) : null}
        </div>

        {checkoutReady ? (
          <div className="shrink-0 border-t border-neutral-100 bg-white px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3">
            <button
              type="button"
              disabled={pending || lines.length === 0 || !dineInSelectionReady}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--menu-primary)] px-4 text-sm font-bold text-[var(--menu-on-primary)] shadow-md disabled:opacity-60"
              onClick={() => {
                setError(null);
                const selectedTable =
                  fulfillment === "dine_in"
                    ? availableTables.find((table) => table.id === tableId) ?? null
                    : null;
                startTransition(async () => {
                  const result = await placeMenuOrderAction({
                    businessId: menu.businessId,
                    slug: menu.slug,
                    fulfillment,
                    tableId: selectedTable?.id ?? null,
                    tableNumber: selectedTable?.label ?? null,
                    stayDurationMinutes: fulfillment === "dine_in" ? stayDurationMinutes : null,
                    addressId: fulfillment === "delivery" ? addressId : null,
                    customerNote: note.trim() || null,
                    couponCode,
                    redeemPoints: usePoints,
                    lines: lines.map((line) => ({
                      productId: line.productId,
                      variantId: line.variantId,
                      addonIds: line.addonIds,
                      quantity: line.quantity,
                      name: line.name,
                      unitPriceCents: line.priceMinor,
                    })),
                  });
                  if (!result.ok) {
                    setError(copy.messages[result.message]);
                    if (result.message === "table_occupied" || result.message === "table_inactive") {
                      const next = await listOrderingTablesAction(menu.businessId);
                      setTables(next);
                      setTableId("");
                    }
                    return;
                  }
                  onPlaced(result.publicCode);
                });
              }}
            >
              {pending ? (
                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <ShoppingBag className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {pending
                  ? copy.placing
                  : `${copy.placeOrder} · ${formatMoney(total, menu.currency, locale)}`}
              </span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SectionIcon({
  icon,
  title,
  className = "",
  children,
}: {
  icon: ReactNode;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={className}>
      <div className="mb-2.5 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_12%,white)] text-[var(--menu-primary)]">
          {icon}
        </span>
        <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function FulfillmentCard({
  selected,
  title,
  hint,
  icon,
  onSelect,
}: {
  selected: boolean;
  title: string;
  hint: string;
  icon: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`relative flex min-h-[7.5rem] flex-col items-start gap-2 rounded-2xl border px-3 py-3 text-start transition ${
        selected
          ? "border-[var(--menu-primary)] bg-[color-mix(in_srgb,var(--menu-primary)_6%,white)] ring-1 ring-[var(--menu-primary)]"
          : "border-neutral-200 bg-white hover:border-neutral-300"
      }`}
    >
      {selected ? (
        <span className="absolute end-2 top-2 grid size-5 place-items-center rounded-full bg-[var(--menu-primary)] text-white">
          <Check className="size-3" strokeWidth={3} aria-hidden="true" />
        </span>
      ) : null}
      <span
        className={`grid size-10 place-items-center rounded-full ${
          selected
            ? "bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
            : "bg-[color-mix(in_srgb,var(--menu-primary)_10%,white)] text-[var(--menu-primary)]"
        }`}
      >
        {icon}
      </span>
      <span className="pe-4 text-sm font-bold leading-tight text-neutral-900">{title}</span>
      <span className="text-[11px] leading-snug text-neutral-500">{hint}</span>
    </button>
  );
}

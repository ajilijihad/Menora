"use client";

import { useMemo, useState, useTransition } from "react";
import { X } from "lucide-react";

import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { deliveryFeeForSubtotal, type OrderFulfillment } from "@/lib/orders/schema";
import type { PublicMenu } from "@/lib/menus/public-menu";
import { placeMenuOrderAction } from "@/modules/orders/actions";
import type { CustomerAddressRecord } from "@/modules/orders/queries";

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
  onClose: () => void;
  onPlaced: (code: string) => void;
};

export function MenuCheckoutSheet({ menu, locale, copy, lines, addresses, onClose, onPlaced }: Props) {
  const ordering = menu.ordering;
  const defaultFulfillment: OrderFulfillment =
    ordering.dineInEnabled ? "dine_in" : "delivery";
  const [fulfillment, setFulfillment] = useState<OrderFulfillment>(defaultFulfillment);
  const [tableNumber, setTableNumber] = useState("");
  const [addressId, setAddressId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.priceMinor * line.quantity, 0),
    [lines],
  );
  const deliveryFee =
    fulfillment === "delivery"
      ? deliveryFeeForSubtotal(subtotal, ordering.deliveryFeeCents, ordering.freeDeliveryMinCents)
      : 0;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-[60]">
      <button type="button" className="absolute inset-0 bg-black/45" aria-label={copy.checkout} onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--menu-bg)] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 text-[var(--menu-text)] shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold">{copy.checkout}</h2>
          <button type="button" aria-label={copy.backToOrders} onClick={onClose} className="grid size-9 place-items-center rounded-full border border-black/10">
            <X className="size-4" />
          </button>
        </div>

        <fieldset className="mb-4">
          <legend className="mb-2 text-sm font-semibold">{copy.chooseFulfillment}</legend>
          <div className="grid gap-2">
            {ordering.dineInEnabled ? (
              <label className="flex items-center gap-2 rounded-xl border border-black/8 px-3 py-2.5 text-sm">
                <input
                  type="radio"
                  name="fulfillment"
                  checked={fulfillment === "dine_in"}
                  onChange={() => setFulfillment("dine_in")}
                />
                {copy.fulfillmentDineIn}
              </label>
            ) : null}
            {ordering.deliveryEnabled ? (
              <label className="flex items-center gap-2 rounded-xl border border-black/8 px-3 py-2.5 text-sm">
                <input
                  type="radio"
                  name="fulfillment"
                  checked={fulfillment === "delivery"}
                  onChange={() => setFulfillment("delivery")}
                />
                {copy.fulfillmentDelivery}
              </label>
            ) : null}
          </div>
        </fieldset>

        {fulfillment === "dine_in" ? (
          <label className="mb-4 grid gap-1.5 text-sm">
            <span className="font-semibold">{copy.tableNumber}</span>
            <input
              value={tableNumber}
              onChange={(event) => setTableNumber(event.target.value)}
              className="h-11 rounded-xl border border-black/10 bg-black/[0.03] px-3"
              required
            />
          </label>
        ) : (
          <div className="mb-4 space-y-2">
            <p className="text-sm font-semibold">{copy.selectAddress}</p>
            {addresses.length === 0 ? (
              <p className="text-sm text-[var(--menu-text)]/60">
                {copy.noAddresses}{" "}
                <a href={`/${locale}/account/addresses`} className="underline underline-offset-4">
                  {copy.addAddress}
                </a>
              </p>
            ) : (
              <ul className="space-y-2">
                {addresses.map((address) => (
                  <li key={address.id}>
                    <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-black/8 px-3 py-2.5 text-sm">
                      <input
                        type="radio"
                        name="address"
                        checked={addressId === address.id}
                        onChange={() => setAddressId(address.id)}
                        className="mt-1"
                      />
                      <span>
                        <span className="font-medium">{address.label}</span>
                        <span className="mt-0.5 block text-[var(--menu-text)]/65">{address.line1}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <label className="mb-4 grid gap-1.5 text-sm">
          <span className="font-semibold">{copy.note}</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            className="rounded-xl border border-black/10 bg-black/[0.03] px-3 py-2"
          />
        </label>

        <dl className="mb-4 space-y-1 text-sm">
          <div className="flex justify-between gap-3">
            <dt>{copy.subtotal}</dt>
            <dd className="tabular-nums">{formatMoney(subtotal, menu.currency, locale)}</dd>
          </div>
          {fulfillment === "delivery" ? (
            <div className="flex justify-between gap-3">
              <dt>{deliveryFee === 0 && ordering.freeDeliveryMinCents ? copy.freeDeliveryApplied : copy.delivery}</dt>
              <dd className="tabular-nums">{formatMoney(deliveryFee, menu.currency, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-3 font-semibold">
            <dt>{copy.total}</dt>
            <dd className="tabular-nums">{formatMoney(total, menu.currency, locale)}</dd>
          </div>
          <p className="text-xs text-[var(--menu-text)]/55">{copy.cash}</p>
        </dl>

        {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

        <button
          type="button"
          disabled={pending || lines.length === 0}
          className="flex w-full items-center justify-center rounded-2xl bg-[var(--menu-primary)] px-4 py-3.5 text-sm font-semibold text-[var(--menu-on-primary)] disabled:opacity-60"
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const result = await placeMenuOrderAction({
                businessId: menu.businessId,
                slug: menu.slug,
                fulfillment,
                tableNumber: fulfillment === "dine_in" ? tableNumber : null,
                addressId: fulfillment === "delivery" ? addressId : null,
                customerNote: note.trim() || null,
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
                return;
              }
              onPlaced(result.publicCode);
            });
          }}
        >
          {pending ? copy.placing : `${copy.placeOrder} · ${formatMoney(total, menu.currency, locale)}`}
        </button>
      </div>
    </div>
  );
}

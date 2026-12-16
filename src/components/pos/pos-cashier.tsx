"use client";

import {
  Bike,
  CreditCard,
  Minus,
  Plus,
  Store,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";
import { deliveryFeeForSubtotal, type OrderFulfillment } from "@/lib/orders/schema";
import type { PublicCategory, PublicProduct, PublicTax } from "@/lib/menus/public-menu";
import { netSubtotalMinor, sumActiveTaxes, sumLineTva } from "@/lib/orders/tax";
import { CategoryGlyph } from "@/components/menu/category-glyph";
import { productName, productSecondary } from "@/components/public-menu/menu-details";
import { playPosAddSound } from "@/lib/sound/play";
import { placePosOrderAction } from "@/modules/orders/pos-actions";
import type { RestaurantTableRecord } from "@/modules/tables/queries";

type CartLine = {
  id: string;
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  optionLabel: string | null;
  imageUrl: string | null;
  priceMinor: number;
  priceIncludesTva: boolean;
  quantity: number;
};

const PRODUCT_PAGE_SIZE = 24;
const ALL_CATEGORY_ID = "all";

type Props = {
  locale: Locale;
  businessId: string;
  slug: string;
  currency: string;
  categories: PublicCategory[];
  ordering: {
    deliveryEnabled: boolean;
    dineInEnabled: boolean;
    deliveryFeeCents: number;
    freeDeliveryMinCents: number | null;
    tvaEnabled: boolean;
    tvaRatePercent: number;
    pricesIncludeTva: boolean;
    taxes: PublicTax[];
  };
  copy: PosCopy;
  ordersCopy: OrdersCopy;
  tables: RestaurantTableRecord[];
  productQuery: string;
  onOrderPlaced: () => void;
};

export function PosCashier({
  locale,
  businessId,
  slug,
  currency,
  categories,
  ordering,
  copy,
  ordersCopy,
  tables,
  productQuery,
  onOrderPlaced,
}: Props) {
  const publishedCategories = categories.filter((category) => category.products.length > 0);
  const activeTables = useMemo(() => tables.filter((table) => table.isActive), [tables]);
  const tableAreas = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const table of activeTables) {
      if (!map.has(table.areaId)) {
        map.set(table.areaId, { id: table.areaId, name: table.areaName || "Main" });
      }
    }
    return [...map.values()];
  }, [activeTables]);
  const [categoryId, setCategoryId] = useState(ALL_CATEGORY_ID);
  const [visibleCount, setVisibleCount] = useState(PRODUCT_PAGE_SIZE);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [fulfillment, setFulfillment] = useState<OrderFulfillment>(
    ordering.dineInEnabled ? "dine_in" : ordering.deliveryEnabled ? "delivery" : "takeaway",
  );
  const [tableId, setTableId] = useState(activeTables[0]?.id ?? "");
  const [deliveryLine, setDeliveryLine] = useState("");
  const [note, setNote] = useState("");
  const [pendingProduct, setPendingProduct] = useState<PublicProduct | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const resolvedTableId = activeTables.some((table) => table.id === tableId)
    ? tableId
    : (activeTables[0]?.id ?? "");

  const activeCategory =
    categoryId === ALL_CATEGORY_ID
      ? null
      : publishedCategories.find((category) => category.id === categoryId) ?? null;

  const products = useMemo(() => {
    const term = productQuery.trim().toLowerCase();
    const source =
      term || !activeCategory
        ? publishedCategories.flatMap((category) => category.products)
        : activeCategory.products;
    if (!term) return source.filter((product) => !product.unavailable);
    return source.filter((product) => {
      if (product.unavailable) return false;
      return (
        product.name.toLowerCase().includes(term)
        || (product.nameAr?.toLowerCase().includes(term) ?? false)
      );
    });
  }, [activeCategory, publishedCategories, productQuery]);

  const visibleProducts = products.slice(0, visibleCount);
  const hasMoreProducts = visibleCount < products.length;

  useEffect(() => {
    setVisibleCount(PRODUCT_PAGE_SIZE);
  }, [categoryId, productQuery]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMoreProducts) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((count) => Math.min(count + PRODUCT_PAGE_SIZE, products.length));
        }
      },
      { root: node.parentElement, rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMoreProducts, products.length, visibleProducts.length]);

  const grossSubtotal = lines.reduce((sum, line) => sum + line.priceMinor * line.quantity, 0);
  const tvaAmount = sumLineTva(
    lines.map((line) => ({
      priceCents: line.priceMinor,
      quantity: line.quantity,
    })),
    ordering.tvaRatePercent,
    ordering.tvaEnabled,
    ordering.pricesIncludeTva,
  );
  const subtotal = netSubtotalMinor(
    grossSubtotal,
    tvaAmount,
    ordering.tvaEnabled,
    ordering.pricesIncludeTva,
  );
  const deliveryFee =
    fulfillment === "delivery" && lines.length > 0
      ? deliveryFeeForSubtotal(grossSubtotal, ordering.deliveryFeeCents, ordering.freeDeliveryMinCents)
      : 0;
  const activeTaxes = lines.length > 0 ? ordering.taxes : [];
  const taxAmount = sumActiveTaxes(
    activeTaxes.map((tax) => ({ amountCents: tax.amountCents })),
  );
  const productsPayable =
    ordering.tvaEnabled && ordering.pricesIncludeTva
      ? grossSubtotal
      : subtotal + tvaAmount;
  const total = productsPayable + deliveryFee + taxAmount;
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  function openProduct(product: PublicProduct) {
    if (product.variants.length > 0 || product.addons.length > 0) {
      setPendingProduct(product);
      setVariantId(product.variants[0]?.id ?? null);
      setAddonIds([]);
      return;
    }
    addLine(product, null, []);
  }

  function addLine(product: PublicProduct, nextVariantId: string | null, nextAddonIds: string[]) {
    const variant = product.variants.find((option) => option.id === nextVariantId) ?? null;
    const addons = product.addons.filter((option) => nextAddonIds.includes(option.id));
    const priceMinor =
      (variant ? variant.priceMinor : product.priceMinor)
      + addons.reduce((sum, option) => sum + option.priceMinor, 0);
    const optionLabel = [variant, ...addons]
      .filter(Boolean)
      .map((option) => productName(locale, option!))
      .join(", ") || null;
    const lineId = [product.id, variant?.id ?? "base", ...addons.map((option) => option.id).sort()].join(":");
    setLines((current) => {
      const existing = current.find((line) => line.id === lineId);
      if (existing) {
        return current.map((line) =>
          line.id === lineId ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [
        ...current,
        {
          id: lineId,
          productId: product.id,
          variantId: variant?.id ?? null,
          addonIds: addons.map((option) => option.id),
          name: productName(locale, product),
          optionLabel,
          imageUrl: product.imageUrls[0] ?? null,
          priceMinor,
          priceIncludesTva: ordering.pricesIncludeTva,
          quantity: 1,
        },
      ];
    });
    playPosAddSound();
    setPendingProduct(null);
  }

  function changeQty(id: string, delta: number) {
    setLines((current) =>
      current.flatMap((line) => {
        if (line.id !== id) return [line];
        const quantity = line.quantity + delta;
        return quantity > 0 ? [{ ...line, quantity }] : [];
      }),
    );
    playPosAddSound();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4 lg:flex-row lg:gap-5 lg:p-5">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 sm:gap-4">
        {!productQuery.trim() ? (
          <div className="flex shrink-0 gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryId(ALL_CATEGORY_ID)}
              className={`inline-flex min-w-[7.5rem] shrink-0 items-start gap-2 
                rounded-2xl border px-3 py-3 text-start transition ${
                categoryId === ALL_CATEGORY_ID
                  ? "border-brand bg-brand text-white shadow-md"
                  : "border-line bg-surface text-foreground hover:border-line"
              }`}
            >
              <span
                className={`grid size-9 place-items-center rounded-xl ${
                  categoryId === ALL_CATEGORY_ID ? "bg-surface/20 text-white" : "bg-brand/10 text-brand"
                }`}
              >
                <UtensilsCrossed className="size-4" aria-hidden="true" />
              </span>
              <span className="line-clamp-2 text-sm mt-2 font-bold leading-tight">{copy.allTypes}</span>
            </button>
            {publishedCategories.map((category) => {
              const selected = category.id === categoryId;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategoryId(category.id)}
                  className={`inline-flex min-w-[7.5rem] shrink-0  items-start gap-2 
                    rounded-2xl border px-3 py-3 text-start transition ${
                    selected
                      ? "border-brand bg-brand text-white shadow-md"
                      : "border-line bg-surface text-foreground hover:border-line"
                  }`}
                >
                  <span
                    className={`grid size-9 place-items-center overflow-hidden rounded-xl ${
                      selected
                        ? category.imageUrl
                          ? "bg-white/15"
                          : "bg-surface/20 text-white"
                        : "bg-brand/10 text-brand"
                    }`}
                  >
                    {category.icon || category.imageUrl ? (
                      <CategoryGlyph
                        icon={category.icon}
                        imageUrl={category.imageUrl}
                        className="size-4"
                        imageClassName="size-full object-cover"
                      />
                    ) : (
                      <UtensilsCrossed className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span dir="auto" className="line-clamp-2 mt-2 text-sm font-bold leading-tight">
                    {locale === "ar" ? category.nameAr || category.name : category.name}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="scrollbar-brand min-h-0 flex-1 overflow-y-auto">
          {products.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-line bg-surface
             px-4 py-10 text-center text-sm text-muted">
              {copy.noProducts}
            </p>
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                {visibleProducts.map((product) => {
                  const hasSizes = product.variants.length > 0;
                  const hasAddons = product.addons.length > 0;
                  return (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => openProduct(product)}
                      className="w-full overflow-hidden rounded-xl border border-line bg-surface 
                      text-center shadow-sm transition hover:border-brand/40 hover:shadow-md active:scale-[0.98]"
                    >
                      <div className="relative aspect-[4/3] bg-surface-muted">
                        {product.imageUrls[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.imageUrls[0]} alt="" className="size-full object-cover" />
                        ) : null}
                        {hasSizes || hasAddons ? (
                          <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1 bg-gradient-to-t from-black/55 to-transparent p-2 pt-6">
                            {hasSizes ? (
                              <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px]   text-foreground shadow-sm">
                                {copy.tagSizes}
                              </span>
                            ) : null}
                            {hasAddons ? (
                              <span className="rounded-full bg-brand px-2 py-0.5 text-[8px]  text-white shadow-sm">
                                {copy.tagAddons}
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                      <div className="space-y-1.5 p-2 sm:p-3">
                        <h3 dir="auto" className="line-clamp-2 min-h-10 text-xs font-bold leading-5 sm:text-[8px]">
                          {productName(locale, product)}
                        </h3>
                        <p className="text-xs tabular-nums sm:text-[8px] font-bold text-brand">
                          {formatMoney(product.displayPriceMinor, currency, locale) || product.priceLabel}
                        </p>
                      </div>
                    </button>
                  </li>
                  );
                })}
              </ul>
              {hasMoreProducts ? <div ref={loadMoreRef} className="h-8 w-full" aria-hidden="true" /> : null}
            </>
          )}
        </div>
      </section>

      <div className="shrink-0 lg:hidden">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex h-12 w-full items-center justify-between gap-3 rounded-2xl bg-brand px-4 text-sm font-bold text-white shadow-md"
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <ShoppingBag className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{copy.newOrder}</span>
            <span className="grid min-w-6 place-items-center rounded-full bg-white/20 px-1.5 text-xs leading-6 tabular-nums">
              {itemCount}
            </span>
          </span>
          <span className="shrink-0 tabular-nums">{formatMoney(total, currency, locale)}</span>
        </button>
      </div>

      {cartOpen ? (
        <div
          className="fixed inset-0 z-[84] bg-black/40 lg:hidden"
          aria-hidden="true"
          onClick={() => setCartOpen(false)}
        />
      ) : null}

      <aside
        className={`${cartOpen ? "flex" : "hidden"} fixed inset-x-0 bottom-0 z-[85] max-h-[92dvh] w-full flex-col rounded-t-[1.75rem] border border-line bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.08)] lg:static lg:z-auto lg:flex lg:max-h-none lg:w-[24rem] lg:shrink-0 lg:rounded-[1.75rem]`}
      >
        <div className="flex items-center gap-2 border-b border-line px-4 py-3 lg:py-4">
          <span className="grid size-9 place-items-center rounded-full bg-brand/10 text-brand">
            <ShoppingBag className="size-4" />
          </span>
          <h2 className="min-w-0 flex-1 truncate text-lg font-extrabold">{copy.newOrder}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setCartOpen(false)}
            className="grid size-10 place-items-center rounded-full border border-line text-muted lg:hidden"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={copy.clearCart}
            title={copy.clearCart}
            disabled={lines.length === 0}
            onClick={() => {
              setLines([]);
              setNote("");
              setError(null);
              setNotice(null);
            }}
            className="grid size-10 place-items-center rounded-full border border-line text-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-40"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 border-b border-line px-4 py-3">
          <div className="grid grid-cols-3 gap-2">
            {ordering.dineInEnabled ? (
              <FulfillmentChip
                active={fulfillment === "dine_in"}
                label={ordersCopy.fulfillmentDineIn}
                icon={<Store className="size-3.5" />}
                onClick={() => setFulfillment("dine_in")}
              />
            ) : null}
            <FulfillmentChip
              active={fulfillment === "takeaway"}
              label={ordersCopy.fulfillmentTakeaway}
              icon={<ShoppingBag className="size-3.5" />}
              onClick={() => setFulfillment("takeaway")}
            />
            {ordering.deliveryEnabled ? (
              <FulfillmentChip
                active={fulfillment === "delivery"}
                label={ordersCopy.fulfillmentDelivery}
                icon={<Bike className="size-3.5" />}
                onClick={() => setFulfillment("delivery")}
              />
            ) : null}
          </div>

          {fulfillment === "dine_in" ? (
            activeTables.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900">
                {copy.noActiveTables}
              </p>
            ) : (
              <label className="grid gap-1.5 text-sm">
                <span className="font-semibold text-foreground">{copy.tableLabel}</span>
                <select
                  value={resolvedTableId}
                  onChange={(event) => setTableId(event.target.value)}
                  className="h-11 rounded-2xl border border-line bg-surface-muted px-3 text-sm"
                >
                  <option value="" disabled>
                    {copy.tablePlaceholder}
                  </option>
                  {tableAreas.length > 1
                    ? tableAreas.map((area) => (
                        <optgroup key={area.id} label={area.name}>
                          {activeTables
                            .filter((table) => table.areaId === area.id)
                            .map((table) => (
                              <option key={table.id} value={table.id}>
                                {table.label}
                                {" · "}
                                {copy.seatsShort.replace("{count}", String(table.seats))}
                                {table.occupied ? ` · ${copy.occupied}` : ""}
                              </option>
                            ))}
                        </optgroup>
                      ))
                    : activeTables.map((table) => (
                        <option key={table.id} value={table.id}>
                          {table.label}
                          {" · "}
                          {copy.seatsShort.replace("{count}", String(table.seats))}
                          {table.occupied ? ` · ${copy.occupied}` : ""}
                        </option>
                      ))}
                </select>
              </label>
            )
          ) : null}

          {fulfillment === "delivery" ? (
            <input
              value={deliveryLine}
              onChange={(event) => setDeliveryLine(event.target.value)}
              placeholder={ordersCopy.addressLine}
              className="h-11 w-full rounded-2xl border border-line bg-surface-muted px-3 text-sm"
            />
          ) : null}
        </div>

        <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {lines.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-line px-3 py-8 text-center text-sm text-muted">
              {copy.emptyCart}
            </li>
          ) : (
            lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
                  {line.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={line.imageUrl} alt="" className="size-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p dir="auto" className="truncate text-sm font-bold">{line.name}</p>
                  {line.optionLabel ? (
                    <p className="truncate text-[11px] text-muted">{line.optionLabel}</p>
                  ) : null}
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-line px-1">
                    <button type="button" aria-label={copy.removeItem} onClick={() => changeQty(line.id, -1)} className="grid size-9 place-items-center lg:size-7">
                      <Minus className="size-3.5" />
                    </button>
                    <span className="min-w-5 text-center text-sm font-bold tabular-nums">{line.quantity}</span>
                    <button type="button" onClick={() => changeQty(line.id, 1)} className="grid size-9 place-items-center lg:size-7">
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </div>
                <p className="shrink-0 text-sm font-bold tabular-nums text-brand">
                  {formatMoney(line.priceMinor * line.quantity, currency, locale)}
                </p>
              </li>
            ))
          )}
        </ul>

        <div className="space-y-3 border-t border-line px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={copy.notePlaceholder}
            className="h-10 w-full rounded-xl border border-line bg-surface-muted px-3 text-sm"
          />
          <div className="flex justify-between text-sm text-muted">
            <span>{copy.subtotal}</span>
            <span className="tabular-nums">{formatMoney(subtotal, currency, locale)}</span>
          </div>
          {ordering.tvaEnabled && tvaAmount > 0 ? (
            <div className="flex justify-between text-sm text-muted">
              <span>{ordersCopy.tvaLineWithRate.replace("{rate}", String(ordering.tvaRatePercent))}</span>
              <span className="tabular-nums">+{formatMoney(tvaAmount, currency, locale)}</span>
            </div>
          ) : null}
          {activeTaxes.map((tax) => (
            <div key={tax.id} className="flex justify-between text-sm text-muted">
              <span dir="auto">{tax.name}</span>
              <span className="tabular-nums">+{formatMoney(tax.amountCents, currency, locale)}</span>
            </div>
          ))}
          {deliveryFee > 0 ? (
            <div className="flex justify-between text-sm text-muted">
              <span>{ordersCopy.delivery}</span>
              <span className="tabular-nums">{formatMoney(deliveryFee, currency, locale)}</span>
            </div>
          ) : null}
          <div className="flex items-center justify-between rounded-2xl bg-brand/10 px-3 py-3">
            <span className="font-bold">{copy.total}</span>
            <span className="text-xl font-extrabold tabular-nums text-brand">
              {formatMoney(total, currency, locale)}
            </span>
          </div>
          {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
          {notice ? <p className="text-sm font-medium text-emerald-700">{notice}</p> : null}
          <button
            type="button"
            disabled={
              pending
              || lines.length === 0
              || (fulfillment === "dine_in" && (!resolvedTableId || activeTables.length === 0))
            }
            onClick={() => {
              setError(null);
              setNotice(null);
              const selectedTable =
                fulfillment === "dine_in"
                  ? activeTables.find((table) => table.id === resolvedTableId) ?? null
                  : null;
              startTransition(async () => {
                const result = await placePosOrderAction({
                  businessId,
                  slug,
                  fulfillment,
                  tableId: selectedTable?.id ?? null,
                  tableNumber: selectedTable?.label ?? null,
                  deliveryLine: fulfillment === "delivery" ? deliveryLine : null,
                  customerNote: note.trim() || null,
                  lines: lines.map((line) => ({
                    productId: line.productId,
                    variantId: line.variantId,
                    addonIds: line.addonIds,
                    quantity: line.quantity,
                    name: line.optionLabel ? `${line.name} (${line.optionLabel})` : line.name,
                    unitPriceCents: line.priceMinor,
                  })),
                });
                if (!result.ok) {
                  setError(ordersCopy.messages[result.message]);
                  return;
                }
                setLines([]);
                setNote("");
                setNotice(`${copy.orderPlaced} #${result.publicCode}`);
                onOrderPlaced();
              });
            }}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-sm font-bold text-white shadow-md disabled:opacity-60"
          >
            <CreditCard className="size-4" aria-hidden="true" />
            {pending ? copy.placing : `${copy.placeOrder} · ${formatMoney(total, currency, locale)}`}
          </button>
          <p className="text-center text-[11px] text-muted">{copy.cash}</p>
        </div>
      </aside>

      {pendingProduct ? (
        <div className="fixed inset-0 z-[90] grid place-items-end bg-black/40 p-4 sm:place-items-center">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-surface p-4 shadow-2xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted">{copy.optionsTitle}</p>
                <h3 dir="auto" className="text-lg font-bold">{productName(locale, pendingProduct)}</h3>
                 
              </div>
              <button type="button" onClick={() => setPendingProduct(null)} className="grid size-10 shrink-0 place-items-center rounded-full border border-line">
                <X className="size-4" />
              </button>
            </div>
            {pendingProduct.variants.length > 0 ? (
              <div className="mb-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                  {copy.optionsSizes}
                </p>
                <ul className="space-y-2">
                  {pendingProduct.variants.map((option) => (
                    <li key={option.id}>
                      <button
                        type="button"
                        onClick={() => setVariantId(option.id)}
                        className={`flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-sm ${
                          variantId === option.id ? "border-brand bg-brand/5" : "border-line"
                        }`}
                      >
                        <span dir="auto">{productName(locale, option)}</span>
                        <span className="tabular-nums text-brand">
                          {formatMoney(option.displayPriceMinor, currency, locale)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {pendingProduct.addons.length > 0 ? (
              <div className="mb-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                  {copy.optionsAddons}
                </p>
                <ul className="space-y-2">
                  {pendingProduct.addons.map((option) => {
                    const checked = addonIds.includes(option.id);
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setAddonIds((current) =>
                              checked ? current.filter((id) => id !== option.id) : [...current, option.id],
                            )
                          }
                          className={`flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-sm ${
                            checked ? "border-brand bg-brand/5" : "border-line"
                          }`}
                        >
                          <span dir="auto">{productName(locale, option)}</span>
                          <span className="tabular-nums text-brand">
                            +{formatMoney(option.displayPriceMinor, currency, locale)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => addLine(pendingProduct, variantId, addonIds)}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-brand text-sm font-bold text-white"
            >
              {copy.addToOrder}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FulfillmentChip({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-bold ${
        active ? "border-brand bg-brand text-white" : "border-line bg-surface text-foreground"
      }`}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

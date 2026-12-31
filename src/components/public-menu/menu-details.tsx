import { formatMoney } from "@/lib/i18n/format";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import { localizedText, secondaryText, type PublicProduct } from "@/lib/menus/public-menu";

export function productName(
  locale: Locale,
  product: Pick<PublicProduct, "name" | "nameAr"> & { nameFr?: string | null },
) {
  return localizedText(locale, product.name, product.nameAr, product.nameFr);
}

export function productSecondary(
  locale: Locale,
  product: Pick<PublicProduct, "name" | "nameAr"> & { nameFr?: string | null },
) {
  return secondaryText(locale, product.name, product.nameAr, product.nameFr);
}

export function productDescription(
  locale: Locale,
  product: Pick<PublicProduct, "description" | "descriptionAr"> & { descriptionFr?: string | null },
) {
  const english = product.description ?? "";
  if (!english && !product.descriptionAr && !product.descriptionFr) {
    return null;
  }

  return localizedText(locale, english, product.descriptionAr, product.descriptionFr);
}

export function LabelList({
  labels,
  copy,
  className,
  itemClassName,
}: {
  labels: PublicProduct["labels"];
  copy: PublicMenuCopy;
  className?: string;
  itemClassName?: string;
}) {
  if (labels.length === 0) {
    return null;
  }

  return (
    <ul className={className}>
      {labels.map((label) => (
        <li key={label} className={itemClassName}>
          {copy.labels[label]}
        </li>
      ))}
    </ul>
  );
}

export function PricePair({
  product,
  copy,
  locale,
  currency,
  className,
  compareClassName,
  stacked = false,
}: {
  product: PublicProduct;
  copy: PublicMenuCopy;
  locale: Locale;
  currency: string;
  className?: string;
  compareClassName?: string;
  stacked?: boolean;
}) {
  const compare =
    product.displayCompareMinor === null ? "" : formatMoney(product.displayCompareMinor, currency, locale);
  return (
    <p
      className={`${stacked ? "flex flex-col items-center gap-0.5" : "flex flex-wrap items-baseline gap-x-2"} ${className ?? ""}`}
      style={{ fontSize: "var(--menu-price)" }}
    >
      {compare ? (
        <span className={compareClassName}>
          <span className="sr-only">{copy.was} </span>
          {compare}
        </span>
      ) : null}
      <span className="tabular-nums">{formatMoney(product.displayPriceMinor, currency, locale) || product.priceLabel}</span>
    </p>
  );
}
import type { PublicCategory, PublicMenu, PublicProduct } from "./public-menu";

export const PROMO_CATEGORY_ID = "__promos__";

export function discountedProducts(menu: PublicMenu): PublicProduct[] {
  const seen = new Set<string>();
  const list: PublicProduct[] = [];

  for (const category of menu.categories) {
    for (const product of category.products) {
      if (
        product.discountPercent != null
        && product.discountPercent > 0
        && !seen.has(product.id)
      ) {
        seen.add(product.id);
        list.push(product);
      }
    }
  }

  return list;
}

export function maxDiscountPercent(products: PublicProduct[]): number {
  return products.reduce((max, product) => Math.max(max, product.discountPercent ?? 0), 0);
}

export function promoCategory(
  products: PublicProduct[],
  name: string,
  nameAr: string,
): PublicCategory {
  return {
    id: PROMO_CATEGORY_ID,
    name,
    nameAr,
    nameFr: name,
    description: null,
    descriptionAr: null,
    descriptionFr: null,
    icon: null,
    imageUrl: null,
    products,
  };
}

export function showFreeDeliveryOffer(menu: PublicMenu): boolean {
  return (
    menu.ordering.deliveryEnabled
    && menu.ordering.freeDeliveryMinCents != null
    && menu.ordering.freeDeliveryMinCents > 0
  );
}

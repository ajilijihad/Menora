import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { canEditMenu } from "@/lib/businesses/access";

import { buildCategoryImagePath, buildMenuImagePath, isSafeCategoryImagePath, isSafeMenuImagePath } from "./media";
import { formatMinor, minorUnits } from "./money";
import { parseCategoryForm, parseProductForm } from "./schema";

const businessId = "c1c1c1c1-c1c1-41c1-81c1-c1c1c1c1c1c1";
const productId = "d2d2d2d2-d2d2-42d2-82d2-d2d2d2d2d2d2";
const categoryId = "d1d1d1d1-d1d1-41d1-81d1-d1d1d1d1d1d1";

describe("menu money", () => {
  it("stores decimal prices as integer minor units", () => {
    assert.equal(minorUnits("10.50", 2), 1050);
    assert.equal(minorUnits("10.10", 2), 1010);
    assert.equal(minorUnits("0.29", 2), 29);
    assert.equal(minorUnits("1.25", 3), 1250);
    assert.equal(minorUnits("500", 0), 500);
    assert.equal(minorUnits("10.505", 2), null);
    assert.equal(minorUnits("10.5e1", 2), null);
    assert.equal(formatMinor(1050, 2), "10.50");
    assert.equal(formatMinor(1250, 3), "1.250");
    assert.equal(formatMinor(500, 0), "500");
  });
});

describe("menu validation", () => {
  it("accepts bilingual products and rejects an invalid discount percent", () => {
    const parsed = parseProductForm(
      {
        categoryId,
        name: "Espresso",
        nameAr: "إسبريسو",
        nameFr: "Espresso",
        description: "Short shot",
        descriptionAr: "جرعة قصيرة",
        descriptionFr: "Dose courte",
        price: "4.00",
        discount: "20",
        isActive: "on",
        isPublished: "on",
        isFeatured: "on",
        freeDelivery: "true",
        label: ["vegan", "spicy"],
        variantId: "",
        variantName: "Large",
        variantNameAr: "كبير",
        variantNameFr: "Grand",
        variantPrice: "5.50",
        variantActive: "1",
        addonId: "",
        addonName: "Oat milk",
        addonNameAr: "حليب الشوفان",
        addonNameFr: "Lait d'avoine",
        addonPrice: "0.75",
        addonActive: "1",
      },
      2,
    );

    assert.equal(parsed.ok, true);
    if (!parsed.ok) {
      return;
    }
    assert.equal(parsed.data.priceCents, 400);
    assert.equal(parsed.data.discountPercent, 20);
    assert.equal(parsed.data.freeDelivery, true);
    assert.equal(parsed.data.variants[0]?.priceCents, 550);
    assert.equal(parsed.data.addons[0]?.nameAr, "حليب الشوفان");
    assert.equal(parsed.data.nameFr, "Espresso");
    assert.equal(parsed.data.descriptionFr, "Dose courte");
    assert.equal(parsed.data.variants[0]?.nameFr, "Grand");
    assert.equal(parsed.data.addons[0]?.nameFr, "Lait d'avoine");

    const invalid = parseProductForm(
      {
        categoryId,
        name: "Espresso",
        nameAr: "إسبريسو",
        price: "4.00",
        discount: "95",
      },
      2,
    );
    assert.equal(invalid.ok, false);
    if (!invalid.ok) {
      assert.equal(invalid.message, "discount_invalid");
    }
  });

  it("requires an English category name and keeps Arabic text", () => {
    const parsed = parseCategoryForm({
      name: "Coffee",
      nameAr: "القهوة",
      nameFr: "Café",
      description: "Hot drinks",
      descriptionFr: "Boissons chaudes",
      isPublished: "on",
    });
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.equal(parsed.data.nameAr, "القهوة");
      assert.equal(parsed.data.nameFr, "Café");
      assert.equal(parsed.data.descriptionFr, "Boissons chaudes");
      assert.equal(parsed.data.isPublished, true);
      assert.equal(parsed.data.isActive, false);
    }

    const missing = parseCategoryForm({ name: "   " });
    assert.equal(missing.ok, false);
  });

  it("accepts category and product names without Arabic", () => {
    const category = parseCategoryForm({
      name: "Coffee",
      nameAr: "   ",
    });
    assert.equal(category.ok, true);
    if (category.ok) {
      assert.equal(category.data.nameAr, null);
    }

    const product = parseProductForm(
      {
        categoryId,
        name: "Espresso",
        nameAr: "",
        price: "4.00",
      },
      2,
    );
    assert.equal(product.ok, true);
    if (product.ok) {
      assert.equal(product.data.nameAr, null);
    }
  });
});

describe("menu isolation helpers", () => {
  it("keeps gallery paths inside the owning product and allows editors to manage the menu", () => {
    const path = buildMenuImagePath(
      businessId,
      productId,
      "png",
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    assert.equal(isSafeMenuImagePath(businessId, productId, path), true);
    assert.equal(
      isSafeMenuImagePath(
        businessId,
        productId,
        `${businessId}/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/img-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.png`,
      ),
      false,
    );
    const categoryPath = buildCategoryImagePath(
      businessId,
      categoryId,
      "webp",
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    assert.equal(isSafeCategoryImagePath(businessId, categoryId, categoryPath), true);
    assert.equal(isSafeCategoryImagePath(businessId, productId, categoryPath), false);
    assert.equal(isSafeCategoryImagePath(businessId, categoryId, `${categoryPath}/../secret.webp`), false);
    assert.equal(canEditMenu("editor"), true);
    assert.equal(canEditMenu("manager"), true);
    assert.equal(canEditMenu("owner"), true);
    assert.equal(canEditMenu(null), false);
  });
});

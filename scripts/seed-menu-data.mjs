import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(filePath) {
  const values = {};
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

const env = loadEnv(path.join(root, ".env"));
const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const key = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url?.startsWith("http") || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

async function rest(pathname, { method = "GET", body, prefer } = {}) {
  const headers = {
    apikey: key,
    authorization: `Bearer ${key}`,
    "content-type": "application/json",
  };
  if (prefer) headers.prefer = prefer;
  const response = await fetch(`${url}/rest/v1/${pathname}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${method} ${pathname} failed: ${response.status} ${text}`);
  }
  return data;
}

const categories = [
  {
    name: "Chicken & Burgers",
    name_ar: "دجاج وبرغر",
    description: "Crispy chicken and classic burgers",
    description_ar: "دجاج مقرمش وبرغر كلاسيكي",
    icon: "burger",
    products: [
      ["Zinger Burger", "برغر زنجر", "Spicy fried chicken fillet in a toasted bun", "فيليه دجاج مقلي حار في خبز محمص", 3200, 4000, true],
      ["Classic Beef Burger", "برغر لحم كلاسيكي", "Beef patty with lettuce, tomato, and sauce", "قرص لحم مع خس وطماطم وصلصة", 3500, null, false],
      ["Chicken Wrap", "راب دجاج", "Grilled chicken wrap with garlic sauce", "راب دجاج مشوي مع صلصة ثوم", 2800, 3200, false],
      ["Crispy Chicken Meal", "وجبة دجاج مقرمش", "Three crispy pieces with fries", "ثلاث قطع مقرمشة مع بطاطا", 4500, null, true],
      ["Double Cheese Burger", "برغر دبل تشيز", "Two beef patties with melted cheese", "قرصان لحم مع جبنة ذائبة", 4200, 4800, false],
      ["BBQ Chicken Burger", "برغر دجاج باربكيو", "Grilled chicken with BBQ glaze", "دجاج مشوي بصلصة باربكيو", 3300, null, false],
    ],
  },
  {
    name: "Shawarma Specials",
    name_ar: "شاورما مميزة",
    description: "Freshly carved wraps and plates",
    description_ar: "لفائف وصحون شاورما طازجة",
    icon: "sandwich",
    products: [
      ["Chicken Shawarma Wrap", "شاورما دجاج لف", "Chicken shawarma with pickles and tahini", "شاورما دجاج مع مخلل وطحينة", 2200, 2600, true],
      ["Beef Shawarma Wrap", "شاورما لحم لف", "Beef shawarma with garlic and fries inside", "شاورما لحم مع ثوم وبطاطا", 2500, null, false],
      ["Mixed Shawarma Plate", "صحن شاورما مشكل", "Chicken and beef with rice and salad", "دجاج ولحم مع أرز وسلطة", 4800, 5500, true],
      ["Garlic Shawarma Sandwich", "ساندويش شاورما بالثوم", "Extra garlic sauce sandwich", "ساندويش بصلصة ثوم إضافية", 2400, null, false],
      ["Shawarma Fries Box", "بوكس شاورما بطاطا", "Fries topped with shawarma and sauces", "بطاطا مع شاورما وصلصات", 3000, 3400, false],
      ["Family Shawarma Pack", "باقة شاورما عائلية", "Four wraps with dips", "أربع لفائف مع غموس", 7900, null, false],
    ],
  },
  {
    name: "Grills",
    name_ar: "مشاوي",
    description: "Charcoal-grilled favorites",
    description_ar: "مفضلات على الفحم",
    icon: "grill",
    products: [
      ["Mixed Grill Platter", "صحن مشاوي مشكل", "Kebab, shish tawook, and kofta", "كباب وشيش طاووق وكفتة", 6500, 7200, true],
      ["Shish Tawook", "شيش طاووق", "Marinated chicken skewers", "أسياخ دجاج متبلة", 4200, null, false],
      ["Lamb Kebab", "كباب لحم", "Seasoned minced lamb skewers", "أسياخ لحم غنم مفروم متبل", 5200, null, false],
      ["Grilled Wings", "أجنحة مشوية", "Charcoal wings with chili rub", "أجنحة على الفحم مع بهارات حارة", 3600, 4000, false],
      ["Steak Plate", "صحن ستيك", "Grilled steak with mashed potatoes", "ستيك مشوي مع بطاطا مهروسة", 7800, null, true],
      ["Kofta Sandwich", "ساندويش كفتة", "Kofta in fresh bread with salad", "كفتة في خبز طازج مع سلطة", 2700, null, false],
    ],
  },
  {
    name: "Sides & Salads",
    name_ar: "مقبلات وسلطات",
    description: "Shareable starters and fresh salads",
    description_ar: "مقبلات للمشاركة وسلطات طازجة",
    icon: "salad",
    products: [
      ["French Fries", "بطاطا مقلية", "Crispy salted fries", "بطاطا مقرمشة مملحة", 1200, null, false],
      ["Loaded Fries", "بطاطا محملة", "Cheese, garlic sauce, and herbs", "جبنة وصلصة ثوم وأعشاب", 1800, 2200, false],
      ["Fattoush", "فتوش", "Crisp Levantine salad with sumac", "سلطة شامية مقرمشة بالسماق", 1600, null, false],
      ["Coleslaw", "كول سلو", "Creamy cabbage salad", "سلطة ملفوف كريمية", 1000, null, false],
      ["Hummus Plate", "صحن حمص", "Creamy hummus with olive oil", "حمص كريمي مع زيت زيتون", 1400, null, false],
      ["Garlic Bread", "خبز بالثوم", "Toasted bread with garlic butter", "خبز محمص بزبدة الثوم", 1100, null, false],
    ],
  },
  {
    name: "Drinks & Desserts",
    name_ar: "مشروبات وحلويات",
    description: "Cold drinks and sweet finishes",
    description_ar: "مشروبات باردة ونهايات حلوة",
    icon: "drink",
    products: [
      ["Fresh Lemonade", "ليمونادة طازجة", "Fresh lemon with mint", "ليمون طازج مع نعناع", 1200, null, false],
      ["Cola Can", "علبة كولا", "Chilled soft drink", "مشروب غازي بارد", 800, null, false],
      ["Orange Juice", "عصير برتقال", "Freshly squeezed orange juice", "عصير برتقال طازج", 1400, null, false],
      ["Chocolate Brownie", "براوني شوكولا", "Warm brownie with chocolate sauce", "براوني دافئ مع صلصة شوكولا", 1800, 2200, true],
      ["Kunafa Cup", "كوب كنافة", "Mini kunafa with pistachio", "كنافة صغيرة مع فستق", 2000, null, false],
      ["Ice Cream Scoop", "كرة آيس كريم", "Vanilla or chocolate scoop", "كرة فانيلا أو شوكولا", 900, null, false],
    ],
  },
];

try {
  const businesses = await rest(
    "businesses?select=id,name,slug,currency,business_type&order=created_at.asc",
  );

  if (!businesses?.length) {
    console.error("No businesses found. Create a business first.");
    process.exit(1);
  }

  const preferred =
    businesses.find((business) => business.slug === "ben") ??
    businesses.find((business) => /restaurant|prc|food|benjanet/i.test(`${business.name} ${business.slug}`)) ??
    businesses[0];

  console.log(`Seeding menu for ${preferred.name} (${preferred.slug}) [${preferred.id}]`);

  const existingCategories = await rest(
    `menu_categories?select=id,name,name_ar,sort_order&business_id=eq.${preferred.id}&order=sort_order.asc`,
  );
  const existingProducts = await rest(
    `menu_products?select=id,name,name_ar,category_id&business_id=eq.${preferred.id}`,
  );

  console.log(
    "Before:",
    existingCategories.map((category) => ({
      name: category.name,
      name_ar: category.name_ar,
      products: existingProducts.filter((product) => product.category_id === category.id).length,
    })),
  );

  const sortRows = await rest(
    `menu_categories?select=sort_order&business_id=eq.${preferred.id}&order=sort_order.desc&limit=1`,
  );
  let nextCategorySort = (sortRows?.[0]?.sort_order ?? -1) + 1;

  let createdCategories = 0;
  let createdProducts = 0;

  for (const category of categories) {
    let categoryRow = existingCategories.find(
      (row) => row.name === category.name || row.name_ar === category.name_ar,
    );

    if (!categoryRow) {
      const created = await rest("menu_categories?select=id,name,name_ar", {
        method: "POST",
        prefer: "return=representation",
        body: {
          business_id: preferred.id,
          name: category.name,
          name_ar: category.name_ar,
          description: category.description,
          description_ar: category.description_ar,
          icon: category.icon,
          sort_order: nextCategorySort++,
          is_active: true,
          is_published: true,
        },
      });
      categoryRow = created[0];
      existingCategories.push(categoryRow);
      createdCategories += 1;
      console.log(`Created category: ${categoryRow.name}`);
    } else {
      console.log(`Using existing category: ${categoryRow.name}`);
    }

    const existingNames = new Set(
      existingProducts
        .filter((product) => product.category_id === categoryRow.id)
        .flatMap((product) => [product.name, product.name_ar].filter(Boolean)),
    );

    const productRows = category.products
      .filter(([name, nameAr]) => !existingNames.has(name) && !existingNames.has(nameAr))
      .map((product, index) => {
        const [name, name_ar, description, description_ar, price_cents, compare_at_cents, is_featured] =
          product;
        return {
          business_id: preferred.id,
          category_id: categoryRow.id,
          name,
          name_ar,
          description,
          description_ar,
          price_cents,
          compare_at_cents,
          sort_order: index,
          is_active: true,
          is_published: true,
          stock_status: "in_stock",
          is_featured,
          dietary_labels: [],
        };
      });

    if (productRows.length === 0) {
      console.log(`  (no new products for ${categoryRow.name})`);
      continue;
    }

    const inserted = await rest("menu_products?select=id,name,category_id", {
      method: "POST",
      prefer: "return=representation",
      body: productRows,
    });
    existingProducts.push(...inserted);
    createdProducts += inserted.length;
    console.log(`  + ${inserted.length} products`);
  }

  const finalCategories = await rest(
    `menu_categories?select=id,name&business_id=eq.${preferred.id}`,
  );
  const finalProducts = await rest(
    `menu_products?select=id&business_id=eq.${preferred.id}`,
  );

  console.log(
    `Done. Created ${createdCategories} categories and ${createdProducts} products. Totals now: ${finalCategories.length} categories, ${finalProducts.length} products.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

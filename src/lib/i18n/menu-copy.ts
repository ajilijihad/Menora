import type { CategoryIcon } from "@/lib/menus/category-icons";
import type { DietaryLabel, MenuFilter, MenuMessageCode } from "@/lib/menus/schema";
import type { CurrencyCode } from "@/lib/menus/money";

export type MenuCopy = {
  title: string;
  description: string;
  statCategories: string;
  statProducts: string;
  statPublished: string;
  statUnpublished: string;
  publicMenu: string;
  themeLabel: string;
  customizeAppearance: string;
  categoriesTitle: string;
  categoriesSubtitle: string;
  productsTitle: string;
  productsSubtitle: string;
  oneProduct: string;
  manyProducts: string;
  moreActions: string;
  copyUrl: string;
  copied: string;
  noCategoryMatches: string;
  noStatusMatches: string;
  open: string;
  addCategory: string;
  addProduct: string;
  edit: string;
  back: string;
  search: string;
  searchLabel: string;
  searchCategories: string;
  sort: string;
  sortManual: string;
  sortName: string;
  filterLabel: string;
  categoryLabel: string;
  allCategories: string;
  filters: Record<MenuFilter, string>;
  emptyCategoriesTitle: string;
  emptyCategoriesDescription: string;
  emptyProductsTitle: string;
  emptyProductsDescription: string;
  noMatches: string;
  categoryTitle: string;
  categoryEditTitle: string;
  createCategory: string;
  namePlaceholder: string;
  nameArPlaceholder: string;
  nameFrPlaceholder: string;
  descriptionPlaceholder: string;
  descriptionArPlaceholder: string;
  descriptionFrPlaceholder: string;
  availableHint: string;
  publishedHint: string;
  categoryPicture: string;
  categoryPictureHint: string;
  categoryNoPicture: string;
  categoryImport: string;
  categoryIcons: Record<CategoryIcon, string>;
  productTitle: string;
  productEditTitle: string;
  createProduct: string;
  productNamePlaceholder: string;
  productNameArPlaceholder: string;
  productNameFrPlaceholder: string;
  productDescriptionPlaceholder: string;
  productDescriptionArPlaceholder: string;
  productDescriptionFrPlaceholder: string;
  discountHint: string;
  productAvailableHint: string;
  productStockHint: string;
  productPublishedHint: string;
  productFeaturedHint: string;
  productFreeDeliveryHint: string;
  variantsHint: string;
  addonsHint: string;
  changeImage: string;
  uploadImage: string;
  productImageHint: string;
  fields: {
    name: string;
    nameAr: string;
    nameFr: string;
    description: string;
    descriptionAr: string;
    descriptionFr: string;
    price: string;
    discount: string;
    published: string;
    available: string;
    outOfStock: string;
    featured: string;
    freeDelivery: string;
    priceIncludesTva: string;
    pointsEarn: string;
    labels: string;
    variants: string;
    addons: string;
    images: string;
    activeOption: string;
  };
  currencies: Record<CurrencyCode, string>;
  labels: Record<DietaryLabel, string>;
  priceHint: string;
  imageHint: string;
  addRow: string;
  removeRow: string;
  moveUp: string;
  moveDown: string;
  publish: string;
  unpublish: string;
  deleteCategory: string;
  deleteProduct: string;
  confirmCategory: string;
  confirmProduct: string;
  confirm: string;
  cancel: string;
  save: string;
  create: string;
  pending: string;
  displayStyle: string;
  publicHidden: string;
  previous: string;
  next: string;
  draft: string;
  published: string;
  messages: Record<MenuMessageCode, string>;
};

const currencies = {
  USD: "US dollar",
  EUR: "Euro",
  GBP: "Pound sterling",
  SAR: "Saudi riyal",
  AED: "UAE dirham",
  EGP: "Egyptian pound",
  QAR: "Qatari riyal",
  JOD: "Jordanian dinar",
  KWD: "Kuwaiti dinar",
  BHD: "Bahraini dinar",
  OMR: "Omani rial",
  JPY: "Japanese yen",
} as const;

const currenciesAr = {
  USD: "دولار أمريكي",
  EUR: "يورو",
  GBP: "جنيه إسترليني",
  SAR: "ريال سعودي",
  AED: "درهم إماراتي",
  EGP: "جنيه مصري",
  QAR: "ريال قطري",
  JOD: "دينار أردني",
  KWD: "دينار كويتي",
  BHD: "دينار بحريني",
  OMR: "ريال عماني",
  JPY: "ين ياباني",
} as const;

const labels = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  spicy: "Spicy",
  gluten: "Gluten",
  dairy: "Dairy",
  nuts: "Nuts",
  shellfish: "Shellfish",
  sesame: "Sesame",
} as const;

const labelsAr = {
  vegetarian: "نباتي",
  vegan: "نباتي صرف",
  spicy: "حار",
  gluten: "جلوتين",
  dairy: "ألبان",
  nuts: "مكسرات",
  shellfish: "محار",
  sesame: "سمسم",
} as const;

const messages: Record<MenuMessageCode, string> = {
  name_required: "Enter the English name.",
  name_too_long: "Use a shorter English name.",
  name_ar_required: "Enter the Arabic name.",
  name_ar_too_long: "Use a shorter Arabic name.",
  description_too_long: "Use a shorter description.",
  price_invalid: "Enter a price with the allowed decimal places.",
  discount_invalid: "Enter a whole discount percent from 1 to 90, or leave it empty.",
  category_invalid: "Choose a category from this business.",
  labels_invalid: "Choose dietary labels from the list.",
  variant_invalid: "Check the sizes. Each one needs a name and a price.",
  addon_invalid: "Check the add-ons. Each one needs a name and a price.",
  theme_invalid: "Choose a menu layout from the list.",
  appearance_invalid: "Check the colors and layout choices, then try again.",
  image_type: "Upload a JPG, PNG, or WebP image.",
  image_too_large: "Use an image of 1.5 MB or smaller.",
  image_failed: "The item was saved, but an image could not be stored.",
  image_limit: "A product can have at most 8 images.",
  forbidden: "You do not have permission to change this menu.",
  not_found: "That menu item is not available on this business.",
  save_failed: "We could not save that change. Try again.",
  name_taken: "That name is already used in this category.",
  saved: "The menu change was saved.",
  created: "The menu item was created.",
  deleted: "The menu item was deleted.",
  rate_limited: "Too many menu changes. Wait a few minutes and try again.",
  unconfigured: "Menu storage is not configured in this environment yet.",
  plan_limit: "This plan has reached its product limit. Choose a higher plan to add another.",
  category_plan_limit: "This plan has reached its category limit. Choose a higher plan to add another.",
  theme_locked: "This layout is not included in the current plan.",
};

const messagesAr: Record<MenuMessageCode, string> = {
  name_required: "أدخل الاسم بالإنجليزية.",
  name_too_long: "استخدم اسمًا إنجليزيًا أقصر.",
  name_ar_required: "أدخل الاسم بالعربية.",
  name_ar_too_long: "استخدم اسمًا عربيًا أقصر.",
  description_too_long: "استخدم وصفًا أقصر.",
  price_invalid: "أدخل سعرًا بعدد المنازل العشرية المسموح.",
  discount_invalid: "أدخل نسبة خصم صحيحة من 1 إلى 90، أو اترك الحقل فارغًا.",
  category_invalid: "اختر تصنيفًا من هذا العمل.",
  labels_invalid: "اختر تصنيفات غذائية من القائمة.",
  variant_invalid: "راجع الأحجام. كل حجم يحتاج إلى اسم وسعر.",
  addon_invalid: "راجع الإضافات. كل إضافة تحتاج إلى اسم وسعر.",
  theme_invalid: "اختر تخطيط القائمة من الخيارات.",
  appearance_invalid: "راجع الألوان وخيارات التخطيط ثم حاول مرة أخرى.",
  image_type: "ارفع صورة JPG أو PNG أو WebP.",
  image_too_large: "استخدم صورة بحجم 1.5 ميغابايت أو أقل.",
  image_failed: "حُفظ العنصر، لكن تعذر تخزين صورة.",
  image_limit: "يمكن أن يحتوي المنتج على 8 صور كحد أقصى.",
  forbidden: "ليست لديك صلاحية لتعديل هذه القائمة.",
  not_found: "عنصر القائمة هذا غير متاح في هذا العمل.",
  save_failed: "تعذر حفظ هذا التغيير. حاول مرة أخرى.",
  name_taken: "هذا الاسم مستخدم بالفعل في هذا التصنيف.",
  saved: "تم حفظ تغيير القائمة.",
  created: "تم إنشاء عنصر القائمة.",
  deleted: "تم حذف عنصر القائمة.",
  rate_limited: "تغييرات كثيرة في القائمة. انتظر بضع دقائق ثم أعد المحاولة.",
  unconfigured: "تخزين القائمة غير مُعد في هذه البيئة بعد.",
  plan_limit: "وصلت هذه الخطة إلى حد المنتجات. اختر خطة أعلى لإضافة منتج آخر.",
  category_plan_limit: "وصلت هذه الخطة إلى حد الأصناف. اختر خطة أعلى لإضافة صنف آخر.",
  theme_locked: "هذا التخطيط غير مشمول في الخطة الحالية.",
};

export const menuCopyEn: MenuCopy = {
  title: "Menu",
  description: "Manage your categories and products in one place.",
  statCategories: "Categories",
  statProducts: "Products",
  statPublished: "Published",
  statUnpublished: "Unpublished",
  publicMenu: "Public menu",
  themeLabel: "Theme",
  customizeAppearance: "Customize appearance",
  categoriesTitle: "Categories",
  categoriesSubtitle: "Organize your products into menu sections.",
  productsTitle: "Products",
  productsSubtitle: "Manage product names, descriptions, prices, photos, and availability.",
  oneProduct: "1 product",
  manyProducts: "{count} products",
  moreActions: "More actions",
  copyUrl: "Copy",
  copied: "Copied",
  noCategoryMatches: "No products in this category.",
  noStatusMatches: "No products with this status.",
  open: "Menu",
  addCategory: "Add category",
  addProduct: "Add product",
  edit: "Edit",
  back: "Back to menu",
  search: "Search",
  searchLabel: "Search products...",
  searchCategories: "Search categories...",
  sort: "Sort",
  sortManual: "Current order",
  sortName: "Name",
  filterLabel: "Show",
  categoryLabel: "Category",
  allCategories: "All categories",
  filters: {
    all: "All products",
    published: "Published",
    draft: "Drafts",
    out_of_stock: "Out of stock",
    featured: "Featured",
  },
  emptyCategoriesTitle: "No categories yet",
  emptyCategoriesDescription: "Create a category before you add products.",
  emptyProductsTitle: "No products yet",
  emptyProductsDescription: "Add a product to this menu. Prices use the business currency.",
  noMatches: "No products match this search.",
  categoryTitle: "Create category",
  categoryEditTitle: "Edit category",
  createCategory: "Create category",
  namePlaceholder: "Enter category name in English",
  nameArPlaceholder: "أدخل اسم الفئة بالعربية",
  nameFrPlaceholder: "Enter category name in French",
  descriptionPlaceholder: "Enter a short description for this category in English...",
  descriptionArPlaceholder: "أدخل وصفًا مختصرًا لهذه الفئة بالعربية...",
  descriptionFrPlaceholder: "Enter a short description for this category in French...",
  availableHint: "Show this category in your menu.",
  publishedHint: "Make this category visible to customers.",
  categoryPicture: "Picture",
  categoryPictureHint: "Optional. Choose a food or drink icon, or import an image. Leave both empty to add the category without a picture.",
  categoryNoPicture: "No picture",
  categoryImport: "Import image",
  categoryIcons: {
    meal: "Meal",
    drink: "Drink",
    juice: "Juice",
    coffee: "Coffee",
    water: "Water",
    wine: "Wine",
    beer: "Beer",
    cocktail: "Cocktail",
    milk: "Milk",
    fish: "Fish",
    vegetable: "Vegetable",
    salad: "Salad",
    fruit: "Fruit",
    dessert: "Dessert",
    "ice-cream": "Ice cream",
    cake: "Cake",
    bakery: "Bakery",
    burger: "Burger",
    pizza: "Pizza",
    chicken: "Chicken",
    meat: "Meat",
    soup: "Soup",
    breakfast: "Breakfast",
    sandwich: "Sandwich",
    grill: "Grill",
    snack: "Snack",
  },
  productTitle: "Create product",
  productEditTitle: "Edit product",
  createProduct: "Create product",
  productNamePlaceholder: "Enter product name in English",
  productNameArPlaceholder: "أدخل اسم المنتج بالعربية",
  productNameFrPlaceholder: "Enter product name in French",
  productDescriptionPlaceholder: "Enter a description for this product in English...",
  productDescriptionArPlaceholder: "أدخل وصفًا للمنتج بالعربية...",
  productDescriptionFrPlaceholder: "Enter a description for this product in French...",
  discountHint: "Optional. Applies this percent off to the product price and every size/variant.",
  productAvailableHint: "Show this product in your menu.",
  productStockHint: "Mark as out of stock.",
  productPublishedHint: "Make this product visible to customers.",
  productFeaturedHint: "Highlight this product in your menu.",
  productFreeDeliveryHint: "Show a Free delivery tag on this product in the public menu.",
  variantsHint: "Add different sizes with their regular prices. Product discount applies to every size.",
  addonsHint: "Add optional items that customers can choose with this product.",
  changeImage: "Change image",
  uploadImage: "Upload image",
  productImageHint: "JPG, PNG, or WebP. Up to 1.5 MB.",
  fields: {
    name: "English name",
    nameAr: "Arabic name",
    nameFr: "French name",
    description: "English description",
    descriptionAr: "Arabic description",
    descriptionFr: "French description",
    price: "Price",
    discount: "Discount %",
    published: "Published",
    available: "Available",
    outOfStock: "Out of stock",
    featured: "Featured",
    freeDelivery: "Free delivery",
    priceIncludesTva: "Price includes TVA",
    pointsEarn: "Loyalty points (per item)",
    labels: "Dietary labels",
    variants: "Sizes and variants",
    addons: "Add-ons",
    images: "Product image",
    activeOption: "Offered",
  },
  currencies,
  labels,
  priceHint: "Regular price before any discount. Entered in the business currency.",
  imageHint: "JPG, PNG, or WebP. Up to 8 photos, 1.5 MB each. Large photos are reduced before upload.",
  addRow: "Add another",
  removeRow: "Remove",
  moveUp: "Move up",
  moveDown: "Move down",
  publish: "Publish",
  unpublish: "Unpublish",
  deleteCategory: "Delete category",
  deleteProduct: "Delete product",
  confirmCategory: "Delete this category and every product inside it?",
  confirmProduct: "Delete this product, its sizes, add-ons, and photos?",
  confirm: "Delete",
  cancel: "Cancel",
  save: "Save",
  create: "Create",
  pending: "Please wait",
  displayStyle: "Public menu layout",
  publicHidden: "The public page stays hidden until this business is active and published.",
  previous: "Previous",
  next: "Next",
  draft: "Draft",
  published: "Published",
  messages,
};

export const menuCopyAr: MenuCopy = {
  title: "القائمة",
  description: "أدر التصنيفات والمنتجات في مكان واحد.",
  statCategories: "التصنيفات",
  statProducts: "المنتجات",
  statPublished: "المنشور",
  statUnpublished: "غير المنشور",
  publicMenu: "القائمة العامة",
  themeLabel: "المظهر",
  customizeAppearance: "تخصيص المظهر",
  categoriesTitle: "التصنيفات",
  categoriesSubtitle: "نظّم المنتجات في أقسام القائمة.",
  productsTitle: "المنتجات",
  productsSubtitle: "أدر أسماء المنتجات والأوصاف والأسعار والصور والتوفر.",
  oneProduct: "منتج واحد",
  manyProducts: "{count} منتجات",
  moreActions: "المزيد",
  copyUrl: "نسخ",
  copied: "تم النسخ",
  noCategoryMatches: "لا توجد منتجات في هذا التصنيف.",
  noStatusMatches: "لا توجد منتجات بهذه الحالة.",
  open: "القائمة",
  addCategory: "إضافة تصنيف",
  addProduct: "إضافة منتج",
  edit: "تعديل",
  back: "العودة إلى القائمة",
  search: "بحث",
  searchLabel: "ابحث في المنتجات...",
  searchCategories: "ابحث في التصنيفات...",
  sort: "ترتيب",
  sortManual: "الترتيب الحالي",
  sortName: "الاسم",
  filterLabel: "عرض",
  categoryLabel: "التصنيف",
  allCategories: "كل التصنيفات",
  filters: {
    all: "كل المنتجات",
    published: "المنشور",
    draft: "المسودات",
    out_of_stock: "غير متوفر",
    featured: "المميز",
  },
  emptyCategoriesTitle: "لا توجد تصنيفات بعد",
  emptyCategoriesDescription: "أنشئ تصنيفًا قبل إضافة المنتجات.",
  emptyProductsTitle: "لا توجد منتجات بعد",
  emptyProductsDescription: "أضف منتجًا إلى هذه القائمة. تستخدم الأسعار عملة العمل.",
  noMatches: "لا توجد منتجات مطابقة لهذا البحث.",
  categoryTitle: "إنشاء تصنيف",
  categoryEditTitle: "تعديل التصنيف",
  createCategory: "إنشاء تصنيف",
  namePlaceholder: "Enter category name in English",
  nameArPlaceholder: "أدخل اسم الفئة بالعربية",
  nameFrPlaceholder: "أدخل اسم الفئة بالفرنسية",
  descriptionPlaceholder: "Enter a short description for this category in English...",
  descriptionArPlaceholder: "أدخل وصفًا مختصرًا لهذه الفئة بالعربية...",
  descriptionFrPlaceholder: "أدخل وصفًا مختصرًا لهذه الفئة بالفرنسية...",
  availableHint: "أظهر هذا التصنيف في قائمتك.",
  publishedHint: "اجعل هذا التصنيف ظاهرًا للزبائن.",
  categoryPicture: "الصورة",
  categoryPictureHint: "اختياري. اختر أيقونة طعام أو شراب، أو استورد صورة. اتركهما فارغين لإضافة التصنيف بدون صورة.",
  categoryNoPicture: "بدون صورة",
  categoryImport: "استيراد صورة",
  categoryIcons: {
    meal: "وجبة",
    drink: "مشروب",
    juice: "عصير",
    coffee: "قهوة",
    water: "ماء",
    wine: "نبيذ",
    beer: "بيرة",
    cocktail: "كوكتيل",
    milk: "حليب",
    fish: "سمك",
    vegetable: "خضار",
    salad: "سلطة",
    fruit: "فاكهة",
    dessert: "حلويات",
    "ice-cream": "آيس كريم",
    cake: "كيك",
    bakery: "مخبوزات",
    burger: "برغر",
    pizza: "بيتزا",
    chicken: "دجاج",
    meat: "لحم",
    soup: "شوربة",
    breakfast: "فطور",
    sandwich: "ساندويتش",
    grill: "مشاوي",
    snack: "وجبة خفيفة",
  },
  productTitle: "إنشاء منتج",
  productEditTitle: "تعديل المنتج",
  createProduct: "إنشاء منتج",
  productNamePlaceholder: "Enter product name in English",
  productNameArPlaceholder: "أدخل اسم المنتج بالعربية",
  productNameFrPlaceholder: "أدخل اسم المنتج بالفرنسية",
  productDescriptionPlaceholder: "Enter a description for this product in English...",
  productDescriptionArPlaceholder: "أدخل وصفًا للمنتج بالعربية...",
  productDescriptionFrPlaceholder: "أدخل وصفًا للمنتج بالفرنسية...",
  discountHint: "اختياري. تُطبَّق هذه النسبة على سعر المنتج وكل الأحجام/الأنواع.",
  productAvailableHint: "أظهر هذا المنتج في قائمتك.",
  productStockHint: "علّمه كغير متوفر.",
  productPublishedHint: "اجعل هذا المنتج ظاهرًا للزبائن.",
  productFeaturedHint: "أبرز هذا المنتج في قائمتك.",
  productFreeDeliveryHint: "أظهر تاج توصيل مجاني على هذا المنتج في المنيو العام.",
  variantsHint: "أضف أحجامًا بأسعارها العادية. خصم المنتج يُطبَّق على كل الأحجام.",
  addonsHint: "أضف أصنافًا اختيارية يمكن للزبائن اختيارها مع هذا المنتج.",
  changeImage: "تغيير الصورة",
  uploadImage: "رفع صورة",
  productImageHint: "JPG أو PNG أو WebP. حتى 1.5 ميغابايت.",
  fields: {
    name: "الاسم بالإنجليزية",
    nameAr: "الاسم بالعربية",
    nameFr: "الاسم بالفرنسية",
    description: "الوصف بالإنجليزية",
    descriptionAr: "الوصف بالعربية",
    descriptionFr: "الوصف بالفرنسية",
    price: "السعر",
    discount: "نسبة الخصم %",
    published: "منشور",
    available: "متاح",
    outOfStock: "غير متوفر",
    featured: "مميز",
    freeDelivery: "توصيل مجاني",
    priceIncludesTva: "السعر يشمل TVA",
    pointsEarn: "نقاط الولاء (لكل وحدة)",
    labels: "التصنيفات الغذائية",
    variants: "الأحجام والأنواع",
    addons: "الإضافات",
    images: "صورة المنتج",
    activeOption: "معروض",
  },
  currencies: currenciesAr,
  labels: labelsAr,
  priceHint: "السعر العادي قبل الخصم. أدخله بعملة العمل.",
  imageHint: "JPG أو PNG أو WebP. حتى 8 صور، 1.5 ميغابايت لكل صورة. تُصغّر الصور الكبيرة قبل الرفع.",
  addRow: "إضافة أخرى",
  removeRow: "إزالة",
  moveUp: "تحريك لأعلى",
  moveDown: "تحريك لأسفل",
  publish: "نشر",
  unpublish: "إلغاء النشر",
  deleteCategory: "حذف التصنيف",
  deleteProduct: "حذف المنتج",
  confirmCategory: "حذف هذا التصنيف وكل منتج بداخله؟",
  confirmProduct: "حذف هذا المنتج وأحجامه وإضافاته وصوره؟",
  confirm: "حذف",
  cancel: "إلغاء",
  save: "حفظ",
  create: "إنشاء",
  pending: "يرجى الانتظار",
  displayStyle: "تخطيط القائمة العامة",
  publicHidden: "تبقى الصفحة العامة مخفية إلى أن يصبح هذا العمل نشطًا ومنشورًا.",
  previous: "السابق",
  next: "التالي",
  draft: "مسودة",
  published: "منشور",
  messages: messagesAr,
};

const currenciesFr = {
  USD: "Dollar américain",
  EUR: "Euro",
  GBP: "Livre sterling",
  SAR: "Riyal saoudien",
  AED: "Dirham des Émirats",
  EGP: "Livre égyptienne",
  QAR: "Riyal qatari",
  JOD: "Dinar jordanien",
  KWD: "Dinar koweïtien",
  BHD: "Dinar bahreïni",
  OMR: "Rial omanais",
  JPY: "Yen japonais",
} as const;

const labelsFr = {
  vegetarian: "Végétarien",
  vegan: "Végan",
  spicy: "Épicé",
  gluten: "Gluten",
  dairy: "Produits laitiers",
  nuts: "Fruits à coque",
  shellfish: "Crustacés",
  sesame: "Sésame",
} as const;

const messagesFr: Record<MenuMessageCode, string> = {
  name_required: "Saisissez le nom en anglais.",
  name_too_long: "Utilisez un nom anglais plus court.",
  name_ar_required: "Saisissez le nom en arabe.",
  name_ar_too_long: "Utilisez un nom arabe plus court.",
  description_too_long: "Utilisez une description plus courte.",
  price_invalid: "Saisissez un prix avec le nombre de décimales autorisé.",
  discount_invalid: "Saisissez un pourcentage de remise entier de 1 à 90, ou laissez le champ vide.",
  category_invalid: "Choisissez une catégorie de cet établissement.",
  labels_invalid: "Choisissez des labels alimentaires dans la liste.",
  variant_invalid: "Vérifiez les tailles. Chacune a besoin d’un nom et d’un prix.",
  addon_invalid: "Vérifiez les suppléments. Chacun a besoin d’un nom et d’un prix.",
  theme_invalid: "Choisissez une mise en page du menu dans la liste.",
  appearance_invalid: "Vérifiez les couleurs et les choix de mise en page, puis réessayez.",
  image_type: "Téléversez une image JPG, PNG ou WebP.",
  image_too_large: "Utilisez une image de 1,5 Mo ou moins.",
  image_failed: "L’élément a été enregistré, mais une image n’a pas pu être stockée.",
  image_limit: "Un produit peut avoir au plus 8 images.",
  forbidden: "Vous n’avez pas l’autorisation de modifier ce menu.",
  not_found: "Cet élément du menu n’est pas disponible dans cet établissement.",
  save_failed: "Nous n’avons pas pu enregistrer cette modification. Réessayez.",
  name_taken: "Ce nom est déjà utilisé dans cette catégorie.",
  saved: "La modification du menu a été enregistrée.",
  created: "L’élément du menu a été créé.",
  deleted: "L’élément du menu a été supprimé.",
  rate_limited: "Trop de modifications du menu. Attendez quelques minutes puis réessayez.",
  unconfigured: "Le stockage du menu n’est pas encore configuré dans cet environnement.",
  plan_limit: "Cette offre a atteint sa limite de produits. Choisissez une offre supérieure pour en ajouter un autre.",
  category_plan_limit: "Cette offre a atteint sa limite de catégories. Choisissez une offre supérieure pour en ajouter une autre.",
  theme_locked: "Cette mise en page n’est pas incluse dans l’offre actuelle.",
};

export const menuCopyFr: MenuCopy = {
  title: "Menu",
  description: "Gérez vos catégories et produits au même endroit.",
  statCategories: "Catégories",
  statProducts: "Produits",
  statPublished: "Publiés",
  statUnpublished: "Non publiés",
  publicMenu: "Menu public",
  themeLabel: "Thème",
  customizeAppearance: "Personnaliser l’apparence",
  categoriesTitle: "Catégories",
  categoriesSubtitle: "Organisez vos produits en sections du menu.",
  productsTitle: "Produits",
  productsSubtitle: "Gérez les noms, descriptions, prix, photos et disponibilités des produits.",
  oneProduct: "1 produit",
  manyProducts: "{count} produits",
  moreActions: "Plus d’actions",
  copyUrl: "Copier",
  copied: "Copié",
  noCategoryMatches: "Aucun produit dans cette catégorie.",
  noStatusMatches: "Aucun produit avec ce statut.",
  open: "Menu",
  addCategory: "Ajouter une catégorie",
  addProduct: "Ajouter un produit",
  edit: "Modifier",
  back: "Retour au menu",
  search: "Rechercher",
  searchLabel: "Rechercher des produits...",
  searchCategories: "Rechercher des catégories...",
  sort: "Trier",
  sortManual: "Ordre actuel",
  sortName: "Nom",
  filterLabel: "Afficher",
  categoryLabel: "Catégorie",
  allCategories: "Toutes les catégories",
  filters: {
    all: "Tous les produits",
    published: "Publiés",
    draft: "Brouillons",
    out_of_stock: "Rupture de stock",
    featured: "Mis en avant",
  },
  emptyCategoriesTitle: "Aucune catégorie pour le moment",
  emptyCategoriesDescription: "Créez une catégorie avant d’ajouter des produits.",
  emptyProductsTitle: "Aucun produit pour le moment",
  emptyProductsDescription: "Ajoutez un produit à ce menu. Les prix utilisent la devise de l’établissement.",
  noMatches: "Aucun produit ne correspond à cette recherche.",
  categoryTitle: "Créer une catégorie",
  categoryEditTitle: "Modifier la catégorie",
  createCategory: "Créer la catégorie",
  namePlaceholder: "Saisissez le nom de la catégorie en anglais",
  nameArPlaceholder: "أدخل اسم الفئة بالعربية",
  nameFrPlaceholder: "Saisissez le nom de la catégorie en français",
  descriptionPlaceholder: "Saisissez une courte description de cette catégorie en anglais...",
  descriptionArPlaceholder: "أدخل وصفًا مختصرًا لهذه الفئة بالعربية...",
  descriptionFrPlaceholder: "Saisissez une courte description de cette catégorie en français...",
  availableHint: "Afficher cette catégorie dans votre menu.",
  publishedHint: "Rendre cette catégorie visible pour les clients.",
  categoryPicture: "Image",
  categoryPictureHint: "Facultatif. Choisissez une icône de plat ou de boisson, ou importez une image. Laissez les deux vides pour ajouter la catégorie sans image.",
  categoryNoPicture: "Sans image",
  categoryImport: "Importer une image",
  categoryIcons: {
    meal: "Plat",
    drink: "Boisson",
    juice: "Jus",
    coffee: "Café",
    water: "Eau",
    wine: "Vin",
    beer: "Bière",
    cocktail: "Cocktail",
    milk: "Lait",
    fish: "Poisson",
    vegetable: "Légume",
    salad: "Salade",
    fruit: "Fruit",
    dessert: "Dessert",
    "ice-cream": "Glace",
    cake: "Gâteau",
    bakery: "Boulangerie",
    burger: "Burger",
    pizza: "Pizza",
    chicken: "Poulet",
    meat: "Viande",
    soup: "Soupe",
    breakfast: "Petit-déjeuner",
    sandwich: "Sandwich",
    grill: "Grillades",
    snack: "En-cas",
  },
  productTitle: "Créer un produit",
  productEditTitle: "Modifier le produit",
  createProduct: "Créer le produit",
  productNamePlaceholder: "Saisissez le nom du produit en anglais",
  productNameArPlaceholder: "أدخل اسم المنتج بالعربية",
  productNameFrPlaceholder: "Saisissez le nom du produit en français",
  productDescriptionPlaceholder: "Saisissez une description de ce produit en anglais...",
  productDescriptionArPlaceholder: "أدخل وصفًا للمنتج بالعربية...",
  productDescriptionFrPlaceholder: "Saisissez une description de ce produit en français...",
  discountHint: "Facultatif. Applique ce pourcentage de remise au prix du produit et à chaque taille/variante.",
  productAvailableHint: "Afficher ce produit dans votre menu.",
  productStockHint: "Marquer comme en rupture de stock.",
  productPublishedHint: "Rendre ce produit visible pour les clients.",
  productFeaturedHint: "Mettre ce produit en avant dans votre menu.",
  productFreeDeliveryHint: "Afficher une étiquette Livraison gratuite sur ce produit dans le menu public.",
  variantsHint: "Ajoutez différentes tailles avec leurs prix habituels. La remise du produit s’applique à chaque taille.",
  addonsHint: "Ajoutez des articles optionnels que les clients peuvent choisir avec ce produit.",
  changeImage: "Changer l’image",
  uploadImage: "Téléverser une image",
  productImageHint: "JPG, PNG ou WebP. Jusqu’à 1,5 Mo.",
  fields: {
    name: "Nom en anglais",
    nameAr: "Nom en arabe",
    nameFr: "Nom en français",
    description: "Description en anglais",
    descriptionAr: "Description en arabe",
    descriptionFr: "Description en français",
    price: "Prix",
    discount: "Remise %",
    published: "Publié",
    available: "Disponible",
    outOfStock: "Rupture de stock",
    featured: "Mis en avant",
    freeDelivery: "Livraison gratuite",
    priceIncludesTva: "Le prix inclut la TVA",
    pointsEarn: "Points de fidélité (par article)",
    labels: "Labels alimentaires",
    variants: "Tailles et variantes",
    addons: "Suppléments",
    images: "Image du produit",
    activeOption: "Proposé",
  },
  currencies: currenciesFr,
  labels: labelsFr,
  priceHint: "Prix habituel avant toute remise. Saisi dans la devise de l’établissement.",
  imageHint: "JPG, PNG ou WebP. Jusqu’à 8 photos, 1,5 Mo chacune. Les grandes photos sont réduites avant le téléversement.",
  addRow: "Ajouter une autre",
  removeRow: "Retirer",
  moveUp: "Monter",
  moveDown: "Descendre",
  publish: "Publier",
  unpublish: "Dépublier",
  deleteCategory: "Supprimer la catégorie",
  deleteProduct: "Supprimer le produit",
  confirmCategory: "Supprimer cette catégorie et tous les produits qu’elle contient ?",
  confirmProduct: "Supprimer ce produit, ses tailles, ses suppléments et ses photos ?",
  confirm: "Supprimer",
  cancel: "Annuler",
  save: "Enregistrer",
  create: "Créer",
  pending: "Veuillez patienter",
  displayStyle: "Mise en page du menu public",
  publicHidden: "La page publique reste masquée tant que cet établissement n’est pas actif et publié.",
  previous: "Précédent",
  next: "Suivant",
  draft: "Brouillon",
  published: "Publié",
  messages: messagesFr,
};

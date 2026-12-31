import type { SocialNetwork, WeekDay } from "@/lib/businesses/schema";
import type { DietaryLabel } from "@/lib/menus/schema";

export type PublicMenuCopy = {
  searchLabel: string;
  searchPlaceholder: string;
  categories: string;
  ads: string;
  closeIntroAd: string;
  featured: string;
  promoCategory: string;
  freeDeliveryTitle: string;
  freeDeliveryMin: string;
  promoUpTo: string;
  promoOnSelectItems: string;
  promoView: string;
  deliveryEtaMinutes: string;
  deliveryOnTimePromise: string;
  deliveryFeeFree: string;
  deliveryByRestaurant: string;
  productFreeDelivery: string;
  productPointsTag: string;
  bestSeller: string;
  soldOut: string;
  variants: string;
  addons: string;
  customisable: string;
  contact: string;
  hours: string;
  closed: string;
  open24: string;
  address: string;
  phone: string;
  map: string;
  emptyTitle: string;
  emptyDescription: string;
  noMatches: string;
  noMatchesHint: string;
  closeSearch: string;
  notFoundTitle: string;
  notFoundDescription: string;
  unavailableTitle: string;
  unavailableDescription: string;
  errorTitle: string;
  errorDescription: string;
  retry: string;
  switchLanguage: string;
  skipToMenu: string;
  bookOpen: string;
  bookNext: string;
  bookPrev: string;
  bookContents: string;
  bookPage: string;
  viewAll: string;
  foodMenu: string;
  bookATable: string;
  openMenu: string;
  closeMenu: string;
  openInfo: string;
  closeInfo: string;
  infoTitle: string;
  hoursHeading: string;
  visitHeading: string;
  followHeading: string;
  openNow: string;
  closedNow: string;
  copyPhone: string;
  phoneCopied: string;
  was: string;
  backHome: string;
  days: Record<WeekDay, string>;
  socials: Record<SocialNetwork, string>;
  labels: Record<DietaryLabel, string>;
  businessTypes: Record<"restaurant" | "cafe" | "bakery" | "other", string | null>;
};

const days = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
} as const;

const daysAr = {
  monday: "الاثنين",
  tuesday: "الثلاثاء",
  wednesday: "الأربعاء",
  thursday: "الخميس",
  friday: "الجمعة",
  saturday: "السبت",
  sunday: "الأحد",
} as const;

const socials = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  x: "X",
  website: "Website",
} as const;

const socialsAr = {
  instagram: "إنستغرام",
  facebook: "فيسبوك",
  tiktok: "تيك توك",
  x: "إكس",
  website: "الموقع",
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

export const publicMenuCopyEn: PublicMenuCopy = {
  searchLabel: "Search",
  searchPlaceholder: "Search for a meal or item",
  categories: "Categories",
  ads: "Promotions",
  closeIntroAd: "Close promotion",
  featured: "Featured",
  promoCategory: "Discounts",
  freeDeliveryTitle: "Free delivery",
  freeDeliveryMin: "Min. {amount}",
  promoUpTo: "Up to {percent}% off",
  promoOnSelectItems: "On select items",
  promoView: "View",
  deliveryEtaMinutes: "{minutes} min",
  deliveryOnTimePromise: "On-time Promise",
  deliveryFeeFree: "Free",
  deliveryByRestaurant: "Delivery",
  productFreeDelivery: "Free delivery",
  productPointsTag: "+{count} pts",
  bestSeller: "#{rank} Best seller",
  soldOut: "Sold out",
  variants: "Sizes",
  addons: "Add-ons",
  customisable: "Customisable",
  contact: "Visit",
  hours: "Hours",
  closed: "Closed",
  open24: "24/24",
  address: "Address",
  phone: "Phone",
  map: "Map",
  emptyTitle: "This menu is being prepared",
  emptyDescription: "Published dishes will appear here.",
  noMatches: "No results found",
  noMatchesHint: "Please try a different search",
  closeSearch: "Close search",
  notFoundTitle: "Menu not available",
  notFoundDescription: "This address does not have a published menu.",
  unavailableTitle: "Menu temporarily unavailable",
  unavailableDescription: "This menu cannot be loaded in this environment yet.",
  errorTitle: "The menu could not be loaded",
  errorDescription: "Something went wrong while opening this menu. Try again.",
  retry: "Try again",
  switchLanguage: "العربية",
  skipToMenu: "Skip to menu",
  bookOpen: "Open the menu",
  bookNext: "Next page",
  bookPrev: "Previous page",
  bookContents: "Contents",
  bookPage: "{current} / {total}",
  viewAll: "View all",
  foodMenu: "Food Menu",
  bookATable: "Book a Table",
  openMenu: "Open menu details",
  closeMenu: "Close menu details",
  openInfo: "Restaurant info",
  closeInfo: "Close info",
  infoTitle: "Info",
  hoursHeading: "Working Hours",
  visitHeading: "Visit Us",
  followHeading: "Follow Us",
  openNow: "Open now",
  closedNow: "Closed now",
  copyPhone: "Copy phone number",
  phoneCopied: "Copied",
  was: "Was",
  backHome: "Back to home",
  days,
  socials,
  labels,
  businessTypes: {
    restaurant: "Restaurant",
    cafe: "Cafe",
    bakery: "Bakery",
    other: null,
  },
};

export const publicMenuCopyAr: PublicMenuCopy = {
  searchLabel: "بحث",
  searchPlaceholder: "ابحث عن وجبة أو منتج",
  categories: "التصنيفات",
  ads: "العروض",
  closeIntroAd: "إغلاق الإعلان",
  featured: "المميز",
  promoCategory: "الخصومات",
  freeDeliveryTitle: "توصيل مجاني",
  freeDeliveryMin: "من {amount}",
  promoUpTo: "خصم حتى {percent}%",
  promoOnSelectItems: "على منتجات مختارة",
  promoView: "عرض",
  deliveryEtaMinutes: "{minutes} د",
  deliveryOnTimePromise: "وعد بالوقت",
  deliveryFeeFree: "مجاني",
  deliveryByRestaurant: "توصيل",
  productFreeDelivery: "توصيل مجاني",
  productPointsTag: "+{count} نقطة",
  bestSeller: "#{rank} الأكثر مبيعاً",
  soldOut: "نفد",
  variants: "الأحجام",
  addons: "الإضافات",
  customisable: "قابل للتخصيص",
  contact: "الزيارة",
  hours: "الساعات",
  closed: "مغلق",
  open24: "24/24",
  address: "العنوان",
  phone: "الهاتف",
  map: "الخريطة",
  emptyTitle: "هذه القائمة قيد التجهيز",
  emptyDescription: "ستظهر الأطباق المنشورة هنا.",
  noMatches: "لا توجد نتائج",
  noMatchesHint: "جرّب بحثاً مختلفاً",
  closeSearch: "إغلاق البحث",
  notFoundTitle: "القائمة غير متاحة",
  notFoundDescription: "هذا العنوان لا يملك قائمة منشورة.",
  unavailableTitle: "القائمة غير متاحة مؤقتًا",
  unavailableDescription: "لا يمكن تحميل هذه القائمة في هذه البيئة بعد.",
  errorTitle: "تعذر تحميل القائمة",
  errorDescription: "حدث خطأ أثناء فتح هذه القائمة. حاول مرة أخرى.",
  retry: "حاول مرة أخرى",
  switchLanguage: "English",
  skipToMenu: "تخطي إلى القائمة",
  bookOpen: "افتح القائمة",
  bookNext: "الصفحة التالية",
  bookPrev: "الصفحة السابقة",
  bookContents: "المحتويات",
  bookPage: "{current} / {total}",
  viewAll: "عرض الكل",
  foodMenu: "قائمة الطعام",
  bookATable: "احجز طاولة",
  openMenu: "فتح تفاصيل المنيو",
  closeMenu: "إغلاق تفاصيل المنيو",
  openInfo: "معلومات المطعم",
  closeInfo: "إغلاق المعلومات",
  infoTitle: "معلومات",
  hoursHeading: "ساعات العمل",
  visitHeading: "تواصل معنا",
  followHeading: "تابعنا على",
  openNow: "مفتوح الآن",
  closedNow: "مغلق الآن",
  copyPhone: "نسخ رقم الهاتف",
  phoneCopied: "تم النسخ",
  was: "كان",
  backHome: "العودة إلى الرئيسية",
  days: daysAr,
  socials: socialsAr,
  labels: labelsAr,
  businessTypes: {
    restaurant: "مطعم",
    cafe: "مقهى",
    bakery: "مخبز",
    other: null,
  },
};

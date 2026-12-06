export type AdsCopy = {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  addBanner: string;
  uploading: string;
  linkLabel: string;
  linkPlaceholder: string;
  optional: string;
  active: string;
  inactive: string;
  activate: string;
  deactivate: string;
  delete: string;
  deleteConfirm: string;
  maxReached: string;
  showing: string;
  messages: {
    saved: string;
    deleted: string;
    image_type: string;
    image_too_large: string;
    image_failed: string;
    link_invalid: string;
    limit_reached: string;
    forbidden: string;
    not_found: string;
    save_failed: string;
  };
};

export const adsCopyEn: AdsCopy = {
  title: "Ads",
  description: "Upload banners for your public menu. Multiple banners rotate automatically.",
  emptyTitle: "No banners yet",
  emptyDescription: "Add your first banner to promote offers on the customer menu.",
  addBanner: "Add banner",
  uploading: "Uploading…",
  linkLabel: "Link (optional)",
  linkPlaceholder: "https://…",
  optional: "Optional",
  active: "Active",
  inactive: "Hidden",
  activate: "Show on menu",
  deactivate: "Hide from menu",
  delete: "Delete",
  deleteConfirm: "Delete this banner?",
  maxReached: "You can add up to 8 banners.",
  showing: "{count} banners",
  messages: {
    saved: "Banner saved.",
    deleted: "Banner deleted.",
    image_type: "Use a JPG, PNG, or WebP image.",
    image_too_large: "Image is too large (max 1.5 MB).",
    image_failed: "Could not upload the image.",
    link_invalid: "Link must start with https://",
    limit_reached: "You reached the maximum of 8 banners.",
    forbidden: "You do not have permission to manage ads.",
    not_found: "Banner not found.",
    save_failed: "Could not save the banner.",
  },
};

export const adsCopyAr: AdsCopy = {
  title: "الإعلانات",
  description: "ارفع بنرات لقائمتك العامة. عند وجود أكثر من بنر يتم تدويرها تلقائياً.",
  emptyTitle: "لا توجد بنرات بعد",
  emptyDescription: "أضف أول بنر لعرض العروض في منيو العميل.",
  addBanner: "إضافة بنر",
  uploading: "جارٍ الرفع…",
  linkLabel: "رابط (اختياري)",
  linkPlaceholder: "https://…",
  optional: "اختياري",
  active: "نشط",
  inactive: "مخفي",
  activate: "إظهار في المنيو",
  deactivate: "إخفاء من المنيو",
  delete: "حذف",
  deleteConfirm: "حذف هذا البنر؟",
  maxReached: "يمكنك إضافة حتى 8 بنرات.",
  showing: "{count} بنرات",
  messages: {
    saved: "تم حفظ البنر.",
    deleted: "تم حذف البنر.",
    image_type: "استخدم صورة JPG أو PNG أو WebP.",
    image_too_large: "الصورة كبيرة جداً (الحد 1.5 ميجابايت).",
    image_failed: "تعذر رفع الصورة.",
    link_invalid: "يجب أن يبدأ الرابط بـ https://",
    limit_reached: "وصلت للحد الأقصى 8 بنرات.",
    forbidden: "ليس لديك صلاحية إدارة الإعلانات.",
    not_found: "البنر غير موجود.",
    save_failed: "تعذر حفظ البنر.",
  },
};

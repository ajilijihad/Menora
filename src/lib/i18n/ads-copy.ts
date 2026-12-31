export type AdsCopy = {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  addBanner: string;
  addIntro: string;
  uploading: string;
  linkLabel: string;
  linkPlaceholder: string;
  optional: string;
  placementLabel: string;
  placementBanner: string;
  placementIntro: string;
  placementBannerHint: string;
  placementIntroHint: string;
  bannersSection: string;
  introsSection: string;
  active: string;
  inactive: string;
  activate: string;
  deactivate: string;
  delete: string;
  deleteConfirm: string;
  maxReachedBanners: string;
  maxReachedIntros: string;
  showingBanners: string;
  showingIntros: string;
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
  description: "Upload carousel banners and intro popups for your public menu.",
  emptyTitle: "No ads yet",
  emptyDescription: "Add a banner for the menu carousel or an intro popup shown when customers open the menu.",
  addBanner: "Add banner",
  addIntro: "Add intro ad",
  uploading: "Uploading…",
  linkLabel: "Link (optional)",
  linkPlaceholder: "https://…",
  optional: "Optional",
  placementLabel: "Ad type",
  placementBanner: "Banner",
  placementIntro: "Intro popup",
  placementBannerHint: "Shows in the menu carousel.",
  placementIntroHint: "Full-screen popup when opening the menu.",
  bannersSection: "Menu banners",
  introsSection: "Intro popups",
  active: "Active",
  inactive: "Hidden",
  activate: "Show on menu",
  deactivate: "Hide from menu",
  delete: "Delete",
  deleteConfirm: "Delete this ad?",
  maxReachedBanners: "You can add up to 8 banners.",
  maxReachedIntros: "You can add up to 3 intro ads.",
  showingBanners: "{count} banners",
  showingIntros: "{count} intro ads",
  messages: {
    saved: "Ad saved.",
    deleted: "Ad deleted.",
    image_type: "Use a JPG, PNG, or WebP image.",
    image_too_large: "Image is too large (max 1.5 MB).",
    image_failed: "Could not upload the image.",
    link_invalid: "Link must start with https://",
    limit_reached: "You reached the maximum for this ad type.",
    forbidden: "You do not have permission to manage ads.",
    not_found: "Ad not found.",
    save_failed: "Could not save the ad.",
  },
};

export const adsCopyAr: AdsCopy = {
  title: "الإعلانات",
  description: "ارفع بنرات دوّارة وإعلانات افتتاحية تظهر عند دخول المنيو.",
  emptyTitle: "لا توجد إعلانات بعد",
  emptyDescription: "أضف بنراً لشريط العروض أو إعلاناً افتتاحياً يظهر عند فتح القائمة.",
  addBanner: "إضافة بنر",
  addIntro: "إضافة إعلان افتتاحي",
  uploading: "جارٍ الرفع…",
  linkLabel: "رابط (اختياري)",
  linkPlaceholder: "https://…",
  optional: "اختياري",
  placementLabel: "نوع الإعلان",
  placementBanner: "بنر",
  placementIntro: "إعلان افتتاحي",
  placementBannerHint: "يظهر في شريط العروض داخل المنيو.",
  placementIntroHint: "نافذة كاملة عند فتح القائمة.",
  bannersSection: "بنرات المنيو",
  introsSection: "الإعلانات الافتتاحية",
  active: "نشط",
  inactive: "مخفي",
  activate: "إظهار في المنيو",
  deactivate: "إخفاء من المنيو",
  delete: "حذف",
  deleteConfirm: "حذف هذا الإعلان؟",
  maxReachedBanners: "يمكنك إضافة حتى 8 بنرات.",
  maxReachedIntros: "يمكنك إضافة حتى 3 إعلانات افتتاحية.",
  showingBanners: "{count} بنرات",
  showingIntros: "{count} إعلانات افتتاحية",
  messages: {
    saved: "تم حفظ الإعلان.",
    deleted: "تم حذف الإعلان.",
    image_type: "استخدم صورة JPG أو PNG أو WebP.",
    image_too_large: "الصورة كبيرة جداً (الحد 1.5 ميجابايت).",
    image_failed: "تعذر رفع الصورة.",
    link_invalid: "يجب أن يبدأ الرابط بـ https://",
    limit_reached: "وصلت للحد الأقصى لهذا النوع.",
    forbidden: "ليس لديك صلاحية إدارة الإعلانات.",
    not_found: "الإعلان غير موجود.",
    save_failed: "تعذر حفظ الإعلان.",
  },
};

export const adsCopyFr: AdsCopy = {
  title: "Publicités",
  description: "Téléversez des bannières de carrousel et des fenêtres d’accueil pour votre menu public.",
  emptyTitle: "Aucune publicité pour le moment",
  emptyDescription: "Ajoutez une bannière pour le carrousel du menu ou une fenêtre d’accueil affichée à l’ouverture du menu.",
  addBanner: "Ajouter une bannière",
  addIntro: "Ajouter une publicité d’accueil",
  uploading: "Téléversement…",
  linkLabel: "Lien (facultatif)",
  linkPlaceholder: "https://…",
  optional: "Facultatif",
  placementLabel: "Type de publicité",
  placementBanner: "Bannière",
  placementIntro: "Fenêtre d’accueil",
  placementBannerHint: "S’affiche dans le carrousel du menu.",
  placementIntroHint: "Fenêtre plein écran à l’ouverture du menu.",
  bannersSection: "Bannières du menu",
  introsSection: "Fenêtres d’accueil",
  active: "Active",
  inactive: "Masquée",
  activate: "Afficher sur le menu",
  deactivate: "Masquer du menu",
  delete: "Supprimer",
  deleteConfirm: "Supprimer cette publicité ?",
  maxReachedBanners: "Vous pouvez ajouter jusqu’à 8 bannières.",
  maxReachedIntros: "Vous pouvez ajouter jusqu’à 3 publicités d’accueil.",
  showingBanners: "{count} bannières",
  showingIntros: "{count} publicités d’accueil",
  messages: {
    saved: "Publicité enregistrée.",
    deleted: "Publicité supprimée.",
    image_type: "Utilisez une image JPG, PNG ou WebP.",
    image_too_large: "L’image est trop volumineuse (1,5 Mo maximum).",
    image_failed: "Impossible de téléverser l’image.",
    link_invalid: "Le lien doit commencer par https://",
    limit_reached: "Vous avez atteint le maximum pour ce type de publicité.",
    forbidden: "Vous n’avez pas l’autorisation de gérer les publicités.",
    not_found: "Publicité introuvable.",
    save_failed: "Impossible d’enregistrer la publicité.",
  },
};

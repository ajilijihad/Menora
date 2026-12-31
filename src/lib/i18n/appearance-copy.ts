import type {
  CardLayout,
  FeaturedStyle,
  FontChoice,
  ImageRatio,
  NavStyle,
  SpacingStep,
  TypeScale,
} from "@/lib/menus/appearance";
import type { MenuTheme } from "@/lib/menus/public-menu";

export type AppearanceCopy = {
  title: string;
  description: string;
  preview: string;
  desktop: string;
  mobile: string;
  primary: string;
  secondary: string;
  background: string;
  text: string;
  font: string;
  typeScale: string;
  cardLayout: string;
  imageRatio: string;
  radius: string;
  spacing: string;
  navStyle: string;
  featuredStyle: string;
  logo: string;
  cover: string;
  removeLogo: string;
  removeCover: string;
  save: string;
  saving: string;
  cancel: string;
  reset: string;
  restore: string;
  saved: string;
  contrast: string;
  sampleCategory: string;
  sampleDish: string;
  sampleNote: string;
  readOnly: string;
  discardTitle: string;
  discardDescription: string;
  discardConfirm: string;
  stay: string;
  back: string;
  previewTheme: string;
  applyTheme: string;
  planTitle: string;
  planBody: string;
  changePlan: string;
  themes: Record<MenuTheme, string>;
  fonts: Record<FontChoice, string>;
  scales: Record<TypeScale, string>;
  cards: Record<CardLayout, string>;
  ratios: Record<ImageRatio, string>;
  spaces: Record<SpacingStep, string>;
  navs: Record<NavStyle, string>;
  featured: Record<FeaturedStyle, string>;
};

export const appearanceCopyEn: AppearanceCopy = {
  title: "Theme editor",
  description: "Changes appear in the preview immediately. Save to publish them on the public menu.",
  preview: "Live preview",
  desktop: "Desktop",
  mobile: "Mobile",
  primary: "Primary color",
  secondary: "Secondary color",
  background: "Background color",
  text: "Text color",
  font: "Font",
  typeScale: "Type scale",
  cardLayout: "Product card",
  imageRatio: "Image shape",
  radius: "Corner radius",
  spacing: "Spacing",
  navStyle: "Category navigation",
  featuredStyle: "Featured products",
  logo: "Logo",
  cover: "Cover image",
  removeLogo: "Remove logo",
  removeCover: "Remove cover",
  save: "Save theme",
  saving: "Saving",
  cancel: "Cancel",
  reset: "Reset",
  restore: "Restore default",
  saved: "The theme was saved.",
  contrast: "Text and background are below the usual contrast level. You can still save.",
  sampleCategory: "Sample category",
  sampleDish: "Sample dish",
  sampleNote: "These sample dishes are only in the preview. They are not saved.",
  readOnly: "You can preview this theme. Owners and managers can change it.",
  discardTitle: "Leave without saving?",
  discardDescription: "Your theme changes will be discarded.",
  discardConfirm: "Discard changes",
  stay: "Keep editing",
  back: "Back to menu",
  previewTheme: "Preview",
  applyTheme: "Apply",
  planTitle: "This style is not in your plan",
  planBody: "You can preview it. Applying it needs a plan that includes this style.",
  changePlan: "Change plan",
  themes: {
    "modern-dark": "Modern App",
    "clean-light": "Clean Light",
    "premium-gold": "Premium Gold",
    "fresh-green": "Notebook",
    "traditional-beige": "Traditional Beige",
  },
  fonts: { sans: "Sans", serif: "Serif", mono: "Mono" },
  scales: { sm: "Small", md: "Medium", lg: "Large" },
  cards: { stacked: "Stacked", horizontal: "Horizontal", overlay: "Overlay" },
  ratios: { square: "Square", landscape: "Landscape", portrait: "Portrait" },
  spaces: { compact: "Compact", comfortable: "Comfortable", spacious: "Spacious" },
  navs: { pills: "Pills", underline: "Underline", list: "List" },
  featured: { row: "Row", grid: "Grid", list: "List" },
};

export const appearanceCopyAr: AppearanceCopy = {
  title: "محرر المظهر",
  description: "تظهر التغييرات في المعاينة فورًا. احفظها لتظهر في القائمة العامة.",
  preview: "معاينة مباشرة",
  desktop: "سطح المكتب",
  mobile: "الجوال",
  primary: "اللون الأساسي",
  secondary: "اللون الثانوي",
  background: "لون الخلفية",
  text: "لون النص",
  font: "الخط",
  typeScale: "حجم الخط",
  cardLayout: "بطاقة المنتج",
  imageRatio: "شكل الصورة",
  radius: "استدارة الزوايا",
  spacing: "المسافات",
  navStyle: "تنقل التصنيفات",
  featuredStyle: "المنتجات المميزة",
  logo: "الشعار",
  cover: "صورة الغلاف",
  removeLogo: "إزالة الشعار",
  removeCover: "إزالة الغلاف",
  save: "حفظ المظهر",
  saving: "جار الحفظ",
  cancel: "إلغاء",
  reset: "تراجع",
  restore: "استعادة الافتراضي",
  saved: "تم حفظ المظهر.",
  contrast: "تباين النص والخلفية أقل من المستوى المعتاد. يمكنك الحفظ مع ذلك.",
  sampleCategory: "تصنيف تجريبي",
  sampleDish: "طبق تجريبي",
  sampleNote: "هذه الأطباق التجريبية في المعاينة فقط. لا يتم حفظها.",
  readOnly: "يمكنك معاينة هذا المظهر. المالكون والمديرون هم من يستطيعون تغييره.",
  discardTitle: "المغادرة دون حفظ؟",
  discardDescription: "سيتم تجاهل تغييرات المظهر.",
  discardConfirm: "تجاهل التغييرات",
  stay: "متابعة التحرير",
  back: "العودة إلى القائمة",
  previewTheme: "معاينة",
  applyTheme: "تطبيق",
  planTitle: "هذا النمط غير مشمول في خطتك",
  planBody: "تستطيع معاينته. تطبيقه يحتاج خطة تشمل هذا النمط.",
  changePlan: "تغيير الخطة",
  themes: {
    "modern-dark": "تطبيق حديث",
    "clean-light": "فاتح نظيف",
    "premium-gold": "ذهبي فاخر",
    "fresh-green": "دفتر المنيو",
    "traditional-beige": "بيج تقليدي",
  },
  fonts: { sans: "بلا زخرفة", serif: "بذيل", mono: "ثابت العرض" },
  scales: { sm: "صغير", md: "متوسط", lg: "كبير" },
  cards: { stacked: "متراصة", horizontal: "أفقية", overlay: "متراكبة" },
  ratios: { square: "مربع", landscape: "أفقي", portrait: "عمودي" },
  spaces: { compact: "مضغوط", comfortable: "مريح", spacious: "واسع" },
  navs: { pills: "حبوب", underline: "تسطير", list: "قائمة" },
  featured: { row: "صف", grid: "شبكة", list: "قائمة" },
};

export const appearanceCopyFr: AppearanceCopy = {
  title: "Éditeur de thème",
  description: "Les modifications apparaissent immédiatement dans l’aperçu. Enregistrez-les pour les publier sur le menu public.",
  preview: "Aperçu en direct",
  desktop: "Ordinateur",
  mobile: "Mobile",
  primary: "Couleur principale",
  secondary: "Couleur secondaire",
  background: "Couleur d’arrière-plan",
  text: "Couleur du texte",
  font: "Police",
  typeScale: "Taille du texte",
  cardLayout: "Carte produit",
  imageRatio: "Forme de l’image",
  radius: "Arrondi des coins",
  spacing: "Espacement",
  navStyle: "Navigation des catégories",
  featuredStyle: "Produits mis en avant",
  logo: "Logo",
  cover: "Image de couverture",
  removeLogo: "Supprimer le logo",
  removeCover: "Supprimer la couverture",
  save: "Enregistrer le thème",
  saving: "Enregistrement",
  cancel: "Annuler",
  reset: "Réinitialiser",
  restore: "Restaurer les valeurs par défaut",
  saved: "Le thème a été enregistré.",
  contrast: "Le contraste entre le texte et l’arrière-plan est inférieur au niveau habituel. Vous pouvez tout de même enregistrer.",
  sampleCategory: "Catégorie d’exemple",
  sampleDish: "Plat d’exemple",
  sampleNote: "Ces plats d’exemple n’apparaissent que dans l’aperçu. Ils ne sont pas enregistrés.",
  readOnly: "Vous pouvez prévisualiser ce thème. Les propriétaires et les gérants peuvent le modifier.",
  discardTitle: "Quitter sans enregistrer ?",
  discardDescription: "Les modifications du thème seront abandonnées.",
  discardConfirm: "Abandonner les modifications",
  stay: "Continuer la modification",
  back: "Retour au menu",
  previewTheme: "Aperçu",
  applyTheme: "Appliquer",
  planTitle: "Ce style n’est pas inclus dans votre offre",
  planBody: "Vous pouvez le prévisualiser. Pour l’appliquer, il faut une offre qui inclut ce style.",
  changePlan: "Changer d’offre",
  themes: {
    "modern-dark": "Application moderne",
    "clean-light": "Clair épuré",
    "premium-gold": "Or premium",
    "fresh-green": "Carnet",
    "traditional-beige": "Beige traditionnel",
  },
  fonts: { sans: "Sans", serif: "Serif", mono: "Mono" },
  scales: { sm: "Petite", md: "Moyenne", lg: "Grande" },
  cards: { stacked: "Empilée", horizontal: "Horizontale", overlay: "Superposée" },
  ratios: { square: "Carré", landscape: "Paysage", portrait: "Portrait" },
  spaces: { compact: "Compact", comfortable: "Confortable", spacious: "Spacieux" },
  navs: { pills: "Pastilles", underline: "Soulignement", list: "Liste" },
  featured: { row: "Rangée", grid: "Grille", list: "Liste" },
};

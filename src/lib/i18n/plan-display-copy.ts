import type { MenuTheme } from "@/lib/menus/appearance";
import type { Locale } from "@/lib/i18n/locales";

export type PlanDisplayCopy = {
  businesses: string;
  products: string;
  categories: string;
  menuStyle: string;
  analytics: string;
  analyticsDays: string;
  domains: string;
  unlimited: string;
  counts: {
    menuViews: string;
    employees: string;
    roles: string;
    tables: string;
    banners: string;
    intros: string;
    coupons: string;
    fixedExpenses: string;
    invoices: string;
    orders: string;
    reservations: string;
  };
  features: {
    ordering: string;
    pos: string;
    loyalty: string;
    reviews: string;
    tax: string;
    profit: string;
    qr: string;
    bilingual: string;
  };
  styleNames: Record<MenuTheme, string>;
};

const english: PlanDisplayCopy = {
  businesses: "Businesses",
  products: "Products",
  categories: "Categories",
  menuStyle: "Menu style: {name}",
  analytics: "Analytics",
  analyticsDays: "{count} days",
  domains: "Custom domains",
  unlimited: "Unlimited",
  counts: {
    menuViews: "Menu views / month",
    employees: "Employees",
    roles: "Team roles",
    tables: "Tables",
    banners: "Banner ads",
    intros: "Intro ads",
    coupons: "Coupons",
    fixedExpenses: "Fixed expenses",
    invoices: "Invoices",
    orders: "Orders / month",
    reservations: "Reservations / month",
  },
  features: {
    ordering: "Online ordering",
    pos: "Point of sale",
    loyalty: "Loyalty",
    reviews: "Reviews",
    tax: "Tax",
    profit: "Profit report",
    qr: "QR code",
    bilingual: "English, Arabic, and French",
  },
  styleNames: {
    "modern-dark": "Modern App",
    "clean-light": "Clean Light",
    "premium-gold": "Premium Gold",
    "fresh-green": "Notebook",
    "traditional-beige": "Traditional Beige",
  },
};

const arabic: PlanDisplayCopy = {
  businesses: "الأنشطة",
  products: "المنتجات",
  categories: "الأصناف",
  menuStyle: "نمط القائمة: {name}",
  analytics: "التحليلات",
  analyticsDays: "{count} يوم",
  domains: "النطاقات الخاصة",
  unlimited: "غير محدود",
  counts: {
    menuViews: "مشاهدات القائمة / شهر",
    employees: "الموظفون",
    roles: "أدوار الفريق",
    tables: "الطاولات",
    banners: "إعلانات البنر",
    intros: "الإعلانات الافتتاحية",
    coupons: "الكوبونات",
    fixedExpenses: "المصروفات الثابتة",
    invoices: "الفواتير",
    orders: "الطلبات / شهر",
    reservations: "الحجوزات / شهر",
  },
  features: {
    ordering: "الطلب أونلاين",
    pos: "نقطة البيع",
    loyalty: "الولاء",
    reviews: "التقييمات",
    tax: "الضريبة",
    profit: "تقرير الأرباح",
    qr: "رمز QR",
    bilingual: "العربية والإنجليزية والفرنسية",
  },
  styleNames: {
    "modern-dark": "تطبيق حديث",
    "clean-light": "فاتح نظيف",
    "premium-gold": "ذهبي فاخر",
    "fresh-green": "دفتر المنيو",
    "traditional-beige": "بيج تقليدي",
  },
};

const french: PlanDisplayCopy = {
  businesses: "Établissements",
  products: "Produits",
  categories: "Catégories",
  menuStyle: "Style de menu : {name}",
  analytics: "Analyses",
  analyticsDays: "{count} jours",
  domains: "Domaines personnalisés",
  unlimited: "Illimité",
  counts: {
    menuViews: "Vues du menu / mois",
    employees: "Employés",
    roles: "Rôles d’équipe",
    tables: "Tables",
    banners: "Bannières publicitaires",
    intros: "Publicités d’accueil",
    coupons: "Coupons",
    fixedExpenses: "Dépenses fixes",
    invoices: "Factures",
    orders: "Commandes / mois",
    reservations: "Réservations / mois",
  },
  features: {
    ordering: "Commande en ligne",
    pos: "Point de vente",
    loyalty: "Fidélité",
    reviews: "Avis",
    tax: "Taxe",
    profit: "Rapport de bénéfices",
    qr: "Code QR",
    bilingual: "Anglais, arabe et français",
  },
  styleNames: {
    "modern-dark": "Application moderne",
    "clean-light": "Clair épuré",
    "premium-gold": "Or premium",
    "fresh-green": "Carnet",
    "traditional-beige": "Beige traditionnel",
  },
};

export function planDisplayCopy(locale: Locale): PlanDisplayCopy {
  if (locale === "fr") return french;
  return locale === "ar" ? arabic : english;
}

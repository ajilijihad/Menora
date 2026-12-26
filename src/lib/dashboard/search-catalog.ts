import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { TeamFeature } from "@/lib/team/features";

export type DashboardSearchPage = {
  id: string;
  feature: TeamFeature | "home" | "billing" | "notifications";
  href: string;
  label: string;
  keywords: string[];
};

type BuildPagesInput = {
  locale: string;
  businessId: string;
  copy: DashboardCopy;
  canManage: boolean;
  viewFeatures: TeamFeature[] | null;
  planFeatures: TeamFeature[];
  includeBilling: boolean;
};

function canView(
  feature: TeamFeature | "home" | "billing" | "notifications",
  canManage: boolean,
  viewFeatures: TeamFeature[] | null,
  planFeatures: TeamFeature[],
  fallback: boolean,
): boolean {
  if (feature === "home" || feature === "billing" || feature === "notifications") {
    return fallback;
  }
  if (!planFeatures.includes(feature)) return false;
  if (canManage && viewFeatures === null) return fallback;
  if (viewFeatures) return viewFeatures.includes(feature);
  return fallback;
}

/** Static dashboard destinations searchable from the top bar. */
export function buildDashboardSearchPages({
  locale,
  businessId,
  copy,
  canManage,
  viewFeatures,
  planFeatures,
  includeBilling,
}: BuildPagesInput): DashboardSearchPage[] {
  const base = `/${locale}/dashboard/businesses/${businessId}`;
  const nav = copy.nav;

  const entries: Array<DashboardSearchPage & { show: boolean }> = [
    {
      id: "home",
      feature: "home",
      href: base,
      label: canManage || !viewFeatures ? nav.dashboard : nav.home,
      keywords: ["dashboard", "home", "overview", "لوحة", "رئيسية", "داشبورد"],
      show: canView("dashboard", canManage, viewFeatures, planFeatures, true) || Boolean(viewFeatures),
    },
    {
      id: "menu",
      feature: "menu",
      href: `${base}/menu`,
      label: nav.menu,
      keywords: ["menu", "products", "categories", "قائمة", "منتجات", "أقسام", "اصناف"],
      show: canView("menu", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "design",
      feature: "design",
      href: `${base}/menu/appearance`,
      label: nav.design,
      keywords: ["design", "appearance", "theme", "تصميم", "مظهر", "ثيم"],
      show: canView("design", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "qr",
      feature: "qr",
      href: `${base}/menu/qr`,
      label: nav.qr,
      keywords: ["qr", "barcode", "scan", "كيو آر", "باركود"],
      show: canView("qr", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "orders",
      feature: "orders",
      href: `${base}/orders`,
      label: nav.orders,
      keywords: ["orders", "order", "طلبات", "اوردر"],
      show: canView("orders", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "pos",
      feature: "pos",
      href: `${base}/pos`,
      label: nav.pos,
      keywords: ["pos", "cashier", "point of sale", "كاشير", "نقطة بيع"],
      show: canView("pos", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "tables",
      feature: "tables",
      href: `${base}/tables`,
      label: nav.tables,
      keywords: ["tables", "floor", "طاولات", "صالة"],
      show: canView("tables", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "reservations",
      feature: "reservations",
      href: `${base}/reservations`,
      label: nav.reservations,
      keywords: ["reservations", "booking", "حجز", "حجوزات"],
      show: canView("reservations", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "customers",
      feature: "customers",
      href: `${base}/customers`,
      label: nav.customers,
      keywords: ["customers", "clients", "زبائن", "عملاء"],
      show: canView("customers", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "ads",
      feature: "ads",
      href: `${base}/ads`,
      label: nav.ads,
      keywords: ["ads", "advertising", "banner", "إعلانات", "اعلان"],
      show: canView("ads", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "reviews",
      feature: "reviews",
      href: `${base}/reviews`,
      label: nav.reviews,
      keywords: ["reviews", "ratings", "تقييمات", "مراجعات"],
      show: canView("reviews", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "coupons",
      feature: "coupons",
      href: `${base}/coupons`,
      label: nav.coupons,
      keywords: ["coupons", "discount", "promo", "كوبون", "خصم", "كود"],
      show: canView("coupons", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "loyalty",
      feature: "loyalty",
      href: `${base}/loyalty`,
      label: nav.loyalty,
      keywords: ["loyalty", "points", "نقاط", "ولاء"],
      show: canView("loyalty", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "tax",
      feature: "tax",
      href: `${base}/tax`,
      label: nav.tax,
      keywords: ["tax", "vat", "tva", "ضريبة", "ضريبة القيمة"],
      show: canView("tax", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "hr",
      feature: "hr",
      href: `${base}/hr`,
      label: nav.hr,
      keywords: ["hr", "employees", "staff", "payroll", "موظفين", "موارد", "رواتب"],
      show: canView("hr", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "expenses",
      feature: "expenses",
      href: `${base}/expenses`,
      label: nav.expenses,
      keywords: ["expenses", "invoices", "مصاريف", "فواتير"],
      show: canView("expenses", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "profit",
      feature: "profit",
      href: `${base}/profit`,
      label: nav.profit,
      keywords: ["profit", "report", "أرباح", "تقرير"],
      show: canView("profit", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "team",
      feature: "team",
      href: `${base}/team`,
      label: nav.team,
      keywords: ["team", "roles", "permissions", "أدوار", "صلاحيات", "فريق"],
      show: canView("team", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "analytics",
      feature: "analytics",
      href: `${base}/analytics`,
      label: nav.analytics,
      keywords: ["analytics", "stats", "إحصائيات", "تحليلات"],
      show: canView("analytics", canManage, viewFeatures, planFeatures, true),
    },
    {
      id: "domain",
      feature: "domain",
      href: `${base}/domain`,
      label: nav.domain,
      keywords: ["domain", "dns", "نطاق", "دومين"],
      show: canView("domain", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "settings",
      feature: "settings",
      href: `${base}/settings`,
      label: nav.settings,
      keywords: ["settings", "profile", "business", "إعدادات", "اعدادات"],
      show: canView("settings", canManage, viewFeatures, planFeatures, canManage),
    },
    {
      id: "notifications",
      feature: "notifications",
      href: `${base}/notifications`,
      label: copy.searchNotifications,
      keywords: ["notifications", "alerts", "إشعارات", "تنبيهات"],
      show: true,
    },
    {
      id: "billing",
      feature: "billing",
      href: `/${locale}/dashboard/billing`,
      label: nav.billing,
      keywords: ["billing", "subscription", "plan", "اشتراك", "فوترة", "باقة"],
      show: includeBilling,
    },
  ];

  return entries.filter((entry) => entry.show).map(({ show: _show, ...page }) => page);
}

export function filterDashboardPages(pages: DashboardSearchPage[], query: string): DashboardSearchPage[] {
  const term = query.trim().toLowerCase();
  if (!term) return pages.slice(0, 8);

  return pages
    .map((page) => {
      const haystack = [page.label, ...page.keywords].join(" ").toLowerCase();
      const score = haystack.includes(term) ? (page.label.toLowerCase().startsWith(term) ? 0 : 1) : -1;
      return { page, score };
    })
    .filter((row) => row.score >= 0)
    .sort((a, b) => a.score - b.score || a.page.label.localeCompare(b.page.label))
    .map((row) => row.page);
}

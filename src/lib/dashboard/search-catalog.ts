import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { TeamFeature } from "@/lib/team/features";

export type DashboardSearchPage = {
  id: string;
  feature: TeamFeature | "home" | "billing" | "notifications";
  href: string;
  label: string;
  keywords: string[];
  locked: boolean;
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
  fallback: boolean,
): boolean {
  if (feature === "home" || feature === "billing" || feature === "notifications") {
    return fallback;
  }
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

  const entries: Array<Omit<DashboardSearchPage, "locked"> & { show: boolean }> = [
    {
      id: "home",
      feature: "home",
      href: base,
      label: canManage || !viewFeatures ? nav.dashboard : nav.home,
      keywords: ["dashboard", "home", "overview", "لوحة", "رئيسية", "داشبورد"],
      show: canView("dashboard", canManage, viewFeatures, true) || Boolean(viewFeatures),
    },
    {
      id: "menu",
      feature: "menu",
      href: `${base}/menu`,
      label: nav.menu,
      keywords: ["menu", "products", "categories", "قائمة", "منتجات", "أقسام", "اصناف"],
      show: canView("menu", canManage, viewFeatures, true),
    },
    {
      id: "design",
      feature: "design",
      href: `${base}/menu/appearance`,
      label: nav.design,
      keywords: ["design", "appearance", "theme", "تصميم", "مظهر", "ثيم"],
      show: canView("design", canManage, viewFeatures, true),
    },
    {
      id: "qr",
      feature: "qr",
      href: `${base}/menu/qr`,
      label: nav.qr,
      keywords: ["qr", "barcode", "scan", "كيو آر", "باركود"],
      show: canView("qr", canManage, viewFeatures, true),
    },
    {
      id: "orders",
      feature: "orders",
      href: `${base}/orders`,
      label: nav.orders,
      keywords: ["orders", "order", "طلبات", "اوردر"],
      show: canView("orders", canManage, viewFeatures, true),
    },
    {
      id: "pos",
      feature: "pos",
      href: `${base}/pos`,
      label: nav.pos,
      keywords: ["pos", "cashier", "point of sale", "كاشير", "نقطة بيع"],
      show: canView("pos", canManage, viewFeatures, true),
    },
    {
      id: "tables",
      feature: "tables",
      href: `${base}/tables`,
      label: nav.tables,
      keywords: ["tables", "floor", "طاولات", "صالة"],
      show: canView("tables", canManage, viewFeatures, true),
    },
    {
      id: "reservations",
      feature: "reservations",
      href: `${base}/reservations`,
      label: nav.reservations,
      keywords: ["reservations", "booking", "حجز", "حجوزات"],
      show: canView("reservations", canManage, viewFeatures, true),
    },
    {
      id: "customers",
      feature: "customers",
      href: `${base}/customers`,
      label: nav.customers,
      keywords: ["customers", "clients", "زبائن", "عملاء"],
      show: canView("customers", canManage, viewFeatures, true),
    },
    {
      id: "ads",
      feature: "ads",
      href: `${base}/ads`,
      label: nav.ads,
      keywords: ["ads", "advertising", "banner", "إعلانات", "اعلان"],
      show: canView("ads", canManage, viewFeatures, canManage),
    },
    {
      id: "reviews",
      feature: "reviews",
      href: `${base}/reviews`,
      label: nav.reviews,
      keywords: ["reviews", "ratings", "تقييمات", "مراجعات"],
      show: canView("reviews", canManage, viewFeatures, true),
    },
    {
      id: "coupons",
      feature: "coupons",
      href: `${base}/coupons`,
      label: nav.coupons,
      keywords: ["coupons", "discount", "promo", "كوبون", "خصم", "كود"],
      show: canView("coupons", canManage, viewFeatures, true),
    },
    {
      id: "loyalty",
      feature: "loyalty",
      href: `${base}/loyalty`,
      label: nav.loyalty,
      keywords: ["loyalty", "points", "نقاط", "ولاء"],
      show: canView("loyalty", canManage, viewFeatures, canManage),
    },
    {
      id: "tax",
      feature: "tax",
      href: `${base}/tax`,
      label: nav.tax,
      keywords: ["tax", "vat", "tva", "ضريبة", "ضريبة القيمة"],
      show: canView("tax", canManage, viewFeatures, canManage),
    },
    {
      id: "hr",
      feature: "hr",
      href: `${base}/hr`,
      label: nav.hr,
      keywords: ["hr", "employees", "staff", "payroll", "موظفين", "موارد", "رواتب"],
      show: canView("hr", canManage, viewFeatures, canManage),
    },
    {
      id: "expenses",
      feature: "expenses",
      href: `${base}/expenses`,
      label: nav.expenses,
      keywords: ["expenses", "invoices", "مصاريف", "فواتير"],
      show: canView("expenses", canManage, viewFeatures, canManage),
    },
    {
      id: "profit",
      feature: "profit",
      href: `${base}/profit`,
      label: nav.profit,
      keywords: ["profit", "report", "أرباح", "تقرير"],
      show: canView("profit", canManage, viewFeatures, canManage),
    },
    {
      id: "team",
      feature: "team",
      href: `${base}/team`,
      label: nav.team,
      keywords: ["team", "roles", "permissions", "أدوار", "صلاحيات", "فريق"],
      show: canView("team", canManage, viewFeatures, canManage),
    },
    {
      id: "analytics",
      feature: "analytics",
      href: `${base}/analytics`,
      label: nav.analytics,
      keywords: ["analytics", "stats", "إحصائيات", "تحليلات"],
      show: canView("analytics", canManage, viewFeatures, true),
    },
    {
      id: "domain",
      feature: "domain",
      href: `${base}/domain`,
      label: nav.domain,
      keywords: ["domain", "dns", "نطاق", "دومين"],
      show: canView("domain", canManage, viewFeatures, canManage),
    },
    {
      id: "settings",
      feature: "settings",
      href: `${base}/settings`,
      label: nav.settings,
      keywords: ["settings", "profile", "business", "إعدادات", "اعدادات"],
      show: canView("settings", canManage, viewFeatures, canManage),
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

  return entries.filter((entry) => entry.show).map(({ show: _show, ...page }) => ({
    ...page,
    locked: page.feature !== "home" && page.feature !== "billing" && page.feature !== "notifications" && !planFeatures.includes(page.feature),
  }));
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

import {
  Armchair,
  BarChart3,
  ClipboardList,
  Gift,
  Globe,
  Megaphone,
  MonitorSmartphone,
  Palette,
  Percent,
  Plus,
  QrCode,
  Receipt,
  Settings,
  Shield,
  SquareStack,
  Star,
  TicketPercent,
  TrendingUp,
  UserCog,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import type { ComponentType } from "react";

import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { TeamFeature } from "@/lib/team/features";

export type QuickActionId =
  | "add_product"
  | "menu"
  | "design"
  | "qr"
  | "orders"
  | "pos"
  | "tables"
  | "reservations"
  | "customers"
  | "ads"
  | "reviews"
  | "coupons"
  | "loyalty"
  | "tax"
  | "hr"
  | "expenses"
  | "profit"
  | "analytics"
  | "domain"
  | "settings"
  | "team";

export type QuickActionDefinition = {
  id: QuickActionId;
  feature: TeamFeature;
  /** Path under /dashboard/businesses/[id]. */
  path: string;
  icon: ComponentType<{ className?: string }>;
  tone: string;
  label: (copy: DashboardCopy) => string;
};

export const QUICK_ACTION_CATALOG: readonly QuickActionDefinition[] = [
  { id: "pos", feature: "pos", path: "/pos", icon: MonitorSmartphone, tone: "#FF5A24", label: (c) => c.nav.pos },
  { id: "orders", feature: "orders", path: "/orders", icon: ClipboardList, tone: "#10B981", label: (c) => c.nav.orders },
  { id: "reservations", feature: "reservations", path: "/reservations", icon: Armchair, tone: "#3B82F6", label: (c) => c.nav.reservations },
  { id: "add_product", feature: "menu", path: "/menu/products/new", icon: Plus, tone: "#8B5CF6", label: (c) => c.addProduct },
  { id: "menu", feature: "menu", path: "/menu", icon: UtensilsCrossed, tone: "#F97316", label: (c) => c.nav.menu },
  { id: "customers", feature: "customers", path: "/customers", icon: Users, tone: "#06B6D4", label: (c) => c.nav.customers },
  { id: "coupons", feature: "coupons", path: "/coupons", icon: TicketPercent, tone: "#F59E0B", label: (c) => c.nav.coupons },
  { id: "analytics", feature: "analytics", path: "/analytics", icon: BarChart3, tone: "#EC4899", label: (c) => c.nav.analytics },
  { id: "qr", feature: "qr", path: "/menu/qr", icon: QrCode, tone: "#64748B", label: (c) => c.nav.qr },
  { id: "design", feature: "design", path: "/menu/appearance", icon: Palette, tone: "#A855F7", label: (c) => c.nav.design },
  { id: "tables", feature: "tables", path: "/tables", icon: SquareStack, tone: "#14B8A6", label: (c) => c.nav.tables },
  { id: "reviews", feature: "reviews", path: "/reviews", icon: Star, tone: "#EAB308", label: (c) => c.nav.reviews },
  { id: "loyalty", feature: "loyalty", path: "/loyalty", icon: Gift, tone: "#F43F5E", label: (c) => c.nav.loyalty },
  { id: "ads", feature: "ads", path: "/ads", icon: Megaphone, tone: "#0EA5E9", label: (c) => c.nav.ads },
  { id: "tax", feature: "tax", path: "/tax", icon: Percent, tone: "#84CC16", label: (c) => c.nav.tax },
  { id: "hr", feature: "hr", path: "/hr", icon: UserCog, tone: "#6366F1", label: (c) => c.nav.hr },
  { id: "expenses", feature: "expenses", path: "/expenses", icon: Receipt, tone: "#EF4444", label: (c) => c.nav.expenses },
  { id: "profit", feature: "profit", path: "/profit", icon: TrendingUp, tone: "#22C55E", label: (c) => c.nav.profit },
  { id: "team", feature: "team", path: "/team", icon: Shield, tone: "#8B5CF6", label: (c) => c.nav.team },
  { id: "domain", feature: "domain", path: "/domain", icon: Globe, tone: "#3B82F6", label: (c) => c.nav.domain },
  { id: "settings", feature: "settings", path: "/settings", icon: Settings, tone: "#94A3B8", label: (c) => c.nav.settings },
];

export const DEFAULT_QUICK_ACTIONS: QuickActionId[] = [
  "pos",
  "orders",
  "reservations",
  "add_product",
  "customers",
  "coupons",
  "analytics",
  "qr",
];

const knownIds = new Set<string>(QUICK_ACTION_CATALOG.map((item) => item.id));

export function quickActionsCookieName(businessId: string): string {
  return `menora_qa_${businessId}`;
}

export function parseQuickActionIds(value: string | null | undefined): QuickActionId[] | null {
  if (value === undefined || value === null) return null;
  const ids = value
    .split(",")
    .map((part) => part.trim())
    .filter((part): part is QuickActionId => knownIds.has(part));
  return [...new Set(ids)];
}

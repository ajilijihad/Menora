export const TEAM_FEATURES = [
  "dashboard",
  "menu",
  "design",
  "qr",
  "orders",
  "pos",
  "tables",
  "reservations",
  "customers",
  "ads",
  "reviews",
  "coupons",
  "loyalty",
  "tax",
  "hr",
  "expenses",
  "profit",
  "analytics",
  "domain",
  "settings",
  "team",
] as const;

export type TeamFeature = (typeof TEAM_FEATURES)[number];

export const TEAM_ACTIONS = ["view", "create", "edit", "delete"] as const;

export type TeamAction = (typeof TEAM_ACTIONS)[number];

export type TeamPermissionKey = `${TeamFeature}:${TeamAction}`;

export function isTeamFeature(value: string): value is TeamFeature {
  return (TEAM_FEATURES as readonly string[]).includes(value);
}

export function isTeamAction(value: string): value is TeamAction {
  return (TEAM_ACTIONS as readonly string[]).includes(value);
}

export function permissionKey(feature: TeamFeature, action: TeamAction): TeamPermissionKey {
  return `${feature}:${action}`;
}

export function parsePermissionKey(value: string): { feature: TeamFeature; action: TeamAction } | null {
  const [feature, action] = value.split(":");
  if (!feature || !action || !isTeamFeature(feature) || !isTeamAction(action)) return null;
  return { feature, action };
}

/** Owner/manager bypass — every feature action allowed. */
export function allTeamPermissions(): Set<TeamPermissionKey> {
  const set = new Set<TeamPermissionKey>();
  for (const feature of TEAM_FEATURES) {
    for (const action of TEAM_ACTIONS) {
      set.add(permissionKey(feature, action));
    }
  }
  return set;
}

/** Classic editor membership without a custom team role (legacy canEditMenu surface). */
export function editorDefaultPermissions(): Set<TeamPermissionKey> {
  const set = new Set<TeamPermissionKey>();
  const viewable: TeamFeature[] = [
    "dashboard",
    "menu",
    "design",
    "qr",
    "orders",
    "pos",
    "tables",
    "reservations",
    "customers",
    "reviews",
    "coupons",
    "analytics",
  ];
  for (const feature of viewable) {
    set.add(permissionKey(feature, "view"));
  }
  const editable: TeamFeature[] = ["menu", "design", "qr", "tables", "reservations", "pos", "orders"];
  for (const feature of editable) {
    for (const action of TEAM_ACTIONS) {
      set.add(permissionKey(feature, action));
    }
  }
  return set;
}

export function hasPermission(
  permissions: ReadonlySet<TeamPermissionKey> | null | undefined,
  feature: TeamFeature,
  action: TeamAction,
): boolean {
  if (!permissions) return false;
  return permissions.has(permissionKey(feature, action));
}

/** Sidebar nav keys mapped to team features. */
export const SIDEBAR_FEATURE_BY_NAV: Record<string, TeamFeature> = {
  dashboard: "dashboard",
  menu: "menu",
  design: "design",
  qr: "qr",
  orders: "orders",
  pos: "pos",
  tables: "tables",
  reservations: "reservations",
  customers: "customers",
  ads: "ads",
  reviews: "reviews",
  coupons: "coupons",
  loyalty: "loyalty",
  tax: "tax",
  hr: "hr",
  expenses: "expenses",
  profit: "profit",
  analytics: "analytics",
  domain: "domain",
  settings: "settings",
  team: "team",
};

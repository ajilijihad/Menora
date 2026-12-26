export const teamRoleIcons = [
  "shield",
  "clipboard",
  "wallet",
  "palette",
  "chef",
  "utensils",
  "bell",
  "bike",
  "calculator",
  "megaphone",
  "sparkles",
  "wrench",
  "calendar",
  "package",
  "headset",
  "users",
] as const;

export type TeamRoleIcon = (typeof teamRoleIcons)[number];

export function parseTeamRoleIcon(value: unknown): TeamRoleIcon | null {
  return teamRoleIcons.find((icon) => icon === value) ?? null;
}

const nameHints: Array<{ icon: TeamRoleIcon; pattern: RegExp }> = [
  { icon: "shield", pattern: /admin|أدمن|ادمن|مدير النظام/i },
  { icon: "wallet", pattern: /cashier|كاشير|صندوق/i },
  { icon: "palette", pattern: /design|مصمم|تصميم/i },
  { icon: "chef", pattern: /chef|kitchen|طباخ|شيف|مطبخ/i },
  { icon: "utensils", pattern: /waiter|server|نادل|ويتر/i },
  { icon: "bell", pattern: /host|reception|استقبال|مضيف/i },
  { icon: "bike", pattern: /deliver|driver|توصيل|سائق/i },
  { icon: "calculator", pattern: /account|محاسب/i },
  { icon: "megaphone", pattern: /market|تسويق/i },
  { icon: "sparkles", pattern: /clean|نظاف/i },
  { icon: "wrench", pattern: /maint|صيان/i },
  { icon: "calendar", pattern: /reserv|حجز/i },
  { icon: "package", pattern: /inventor|stock|مخزن|مخزون/i },
  { icon: "headset", pattern: /support|دعم/i },
  { icon: "clipboard", pattern: /manager|مشرف|مدير/i },
];

export function inferTeamRoleIcon(name: string): TeamRoleIcon {
  return nameHints.find((hint) => hint.pattern.test(name))?.icon ?? "users";
}

export function roleIconStorageKey(businessId: string, roleId: string): string {
  return `menor-role-icon:${businessId}:${roleId}`;
}

export function roleIconPendingKey(businessId: string, name: string): string {
  return `menor-role-icon-pending:${businessId}:${name.trim().toLowerCase()}`;
}

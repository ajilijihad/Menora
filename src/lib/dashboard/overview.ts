import { defaultAppearance, type MenuAppearance } from "@/lib/menus/appearance";

export const overviewStepIds = ["info", "categories", "products", "design", "publish"] as const;

export type OverviewStepId = (typeof overviewStepIds)[number];

export function overviewChecklist(input: {
  hasInfo: boolean;
  categoryCount: number;
  productCount: number;
  designSaved: boolean;
  published: boolean;
}): { id: OverviewStepId; done: boolean }[] {
  return [
    { id: "info", done: input.hasInfo },
    { id: "categories", done: input.categoryCount > 0 },
    { id: "products", done: input.productCount > 0 },
    { id: "design", done: input.designSaved },
    { id: "publish", done: input.published },
  ];
}

export function overviewPercent(steps: { done: boolean }[]): number {
  if (steps.length === 0) {
    return 0;
  }

  return Math.round((steps.filter((step) => step.done).length / steps.length) * 100);
}

export function appearanceMatchesDefault(appearance: MenuAppearance): boolean {
  const defaults = defaultAppearance(appearance.theme);
  return (Object.keys(defaults) as (keyof MenuAppearance)[]).every((key) => appearance[key] === defaults[key]);
}

export function viewTrend(days: { menu: number }[]): number | null {
  if (days.length < 2) {
    return null;
  }

  const midpoint = Math.floor(days.length / 2);
  const previous = days.slice(0, midpoint).reduce((sum, day) => sum + day.menu, 0);
  const recent = days.slice(midpoint).reduce((sum, day) => sum + day.menu, 0);
  if (previous <= 0) {
    return null;
  }

  return Math.round(((recent - previous) / previous) * 100);
}

/** ISO instant for 00:00 today in the given IANA time zone (falls back to UTC). */
export function startOfDayIso(timeZone: string, now: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? "0");
    const year = pick("year");
    const month = pick("month");
    const day = pick("day");
    const localAsUtc = Date.UTC(year, month - 1, day, pick("hour"), pick("minute"), pick("second"));
    const offset = localAsUtc - Math.floor(now.getTime() / 1000) * 1000;
    return new Date(Date.UTC(year, month - 1, day) - offset).toISOString();
  } catch {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  }
}

export function daysRemaining(periodEnd: string | null, now: Date): number | null {
  if (!periodEnd) {
    return null;
  }

  const time = Date.parse(periodEnd);
  if (!Number.isFinite(time)) {
    return null;
  }

  return Math.max(0, Math.ceil((time - now.getTime()) / 86_400_000));
}

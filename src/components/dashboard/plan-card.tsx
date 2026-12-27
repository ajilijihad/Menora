import { Crown } from "lucide-react";
import Link from "next/link";

import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";

type PlanCardProps = {
  copy: DashboardCopy;
  name: string | null;
  days: number | null;
  href: string | null;
};

export function PlanCard({ copy, name, days, href }: PlanCardProps) {
  const urgent = days !== null && days < 7;
  const daysLabel =
    days === null
      ? null
      : days === 0
        ? copy.daysLeftToday
        : days === 1
          ? copy.daysLeftOne
          : copy.daysLeft.replace("{count}", String(days));

  return (
    <section className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-white p-4 shadow-[var(--shadow-card)] dark:border-amber-400/20 dark:from-amber-400/10 dark:to-surface">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-400/20 text-amber-500">
          <Crown className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="break-words text-sm font-semibold">{name ?? copy.planUnavailable}</p>
          {daysLabel ? (
            <p className={`mt-1 text-xs ${urgent ? "font-semibold text-red-600 dark:text-red-400" : "text-muted"}`}>
              {daysLabel}
            </p>
          ) : null}
        </div>
      </div>
      {href ? (
        <Link href={href} className="mt-3 inline-flex min-h-10 items-center text-sm font-medium text-brand hover:text-brand-hover">
          {copy.upgrade}
        </Link>
      ) : null}
    </section>
  );
}

import type { ReactNode } from "react";

import { Sparkline } from "./sparkline";

type AnalyticsCardProps = {
  label: string;
  value: string;
  detail?: string;
  icon: ReactNode;
  tone: string;
  chart?: number[];
  trend?: string | null;
  /** hero = key metric, default = standard, compact = secondary metric. */
  size?: "hero" | "default" | "compact";
  className?: string;
  valueClassName?: string;
};

export function AnalyticsCard({
  label,
  value,
  detail,
  icon,
  tone,
  chart,
  trend,
  size = "default",
  className = "",
  valueClassName = "",
}: AnalyticsCardProps) {
  const iconStyle = { backgroundColor: `${tone}1A`, color: tone };

  if (size === "compact") {
    return (
      <article
        className={`flex min-w-0 items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] ${className}`}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={iconStyle}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className={`break-words text-lg font-semibold leading-tight tracking-tight ${valueClassName}`}>{value}</p>
          <p className="break-words text-xs text-muted">{label}</p>
          {detail ? <p className="break-words text-xs text-muted">{detail}</p> : null}
        </div>
      </article>
    );
  }

  const hero = size === "hero";

  return (
    <article
      className={`relative min-w-0 overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)] ${
        hero ? "p-4 sm:p-6" : "p-3 sm:p-4"
      } ${className}`}
    >
      {hero ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-10 size-40 rounded-full opacity-[0.07]"
          style={{ backgroundColor: tone }}
        />
      ) : null}
      <div className="relative flex items-center gap-3">
        <span
          className={`grid shrink-0 place-items-center rounded-xl ${hero ? "size-11 rounded-2xl" : "size-9"}`}
          style={iconStyle}
        >
          {icon}
        </span>
        <p
          className={`min-w-0 flex-1 break-words font-semibold leading-tight tracking-tight ${
            hero ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"
          } ${valueClassName}`}
        >
          {value}
        </p>
        {trend ? (
          <span className={`shrink-0 text-xs font-medium ${trend.startsWith("-") ? "text-red-500" : "text-emerald-500"}`}>
            {trend}
          </span>
        ) : null}
      </div>
      <p className={`relative mt-3 break-words text-muted ${hero ? "text-sm" : "text-xs"}`}>{label}</p>
      {detail ? <p className="relative break-words text-xs text-muted">{detail}</p> : null}
      {chart ? <Sparkline values={chart} color={tone} wide={hero} /> : null}
    </article>
  );
}

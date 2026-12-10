"use client";

import { useState } from "react";

export type ProfitChartMonth = {
  label: string;
  sales: number;
  expenses: number;
  profit: number;
  salesLabel: string;
  expensesLabel: string;
  profitLabel: string;
};

const salesColor = "#FF5A24";
const expenseColor = "#8B5CF6";
const profitColor = "#0F9F6E";

export function ProfitBars({
  months,
  salesLabel,
  expensesLabel,
  profitLabel,
}: {
  months: ProfitChartMonth[];
  salesLabel: string;
  expensesLabel: string;
  profitLabel: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 720;
  const height = 280;
  const pad = { top: 18, right: 16, bottom: 42, left: 52 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const values = months.flatMap((month) => [month.sales, month.expenses, month.profit, 0]);
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const span = max - min || 1;
  const yAt = (value: number) => pad.top + ((max - value) / span) * innerH;
  const group = innerW / Math.max(months.length, 1);
  const bar = Math.max(4, Math.min(16, group / 5));
  const active = hover === null ? null : months[hover];

  return (
    <div className="relative" dir="ltr">
      <Legend salesLabel={salesLabel} expensesLabel={expensesLabel} profitLabel={profitLabel} />
      <svg viewBox={`0 0 ${width} ${height}`} className="h-72 w-full" role="img" aria-label={`${salesLabel}, ${expensesLabel}, ${profitLabel}`}>
        {[0, 0.5, 1].map((step) => {
          const value = min + span * step;
          return (
            <g key={step}>
              <line x1={pad.left} x2={width - pad.right} y1={yAt(value)} y2={yAt(value)} className="stroke-line" strokeDasharray="3 4" />
              <text x={pad.left - 8} y={yAt(value) + 4} textAnchor="end" className="fill-muted text-[11px]">
                {Math.round(value)}
              </text>
            </g>
          );
        })}
        <line x1={pad.left} x2={width - pad.right} y1={yAt(0)} y2={yAt(0)} className="stroke-muted" />
        {months.map((month, index) => {
          const x = pad.left + index * group + group / 2;
          return (
            <g key={month.label} onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}>
              <Bar x={x - bar * 1.6} value={month.sales} yAt={yAt} width={bar} color={salesColor} />
              <Bar x={x - bar * 0.5} value={month.expenses} yAt={yAt} width={bar} color={expenseColor} />
              <Bar x={x + bar * 0.6} value={month.profit} yAt={yAt} width={bar} color={month.profit < 0 ? "#DC2626" : profitColor} />
              <text x={x} y={height - 12} textAnchor="middle" className="fill-muted text-[10px]">
                {month.label}
              </text>
            </g>
          );
        })}
      </svg>
      {active ? (
        <div className="pointer-events-none absolute top-8 start-4 rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-[var(--shadow-card)]">
          <p className="font-medium">{active.label}</p>
          <p className="mt-1 text-muted">{salesLabel}: {active.salesLabel}</p>
          <p className="text-muted">{expensesLabel}: {active.expensesLabel}</p>
          <p className="text-muted">{profitLabel}: {active.profitLabel}</p>
        </div>
      ) : null}
    </div>
  );
}

export function ProfitTrend({ months, label }: { months: ProfitChartMonth[]; label: string }) {
  const width = 720;
  const height = 220;
  const pad = { top: 16, right: 16, bottom: 36, left: 52 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const values = months.map((month) => month.profit);
  const max = Math.max(1, ...values, 0);
  const min = Math.min(0, ...values);
  const span = max - min || 1;
  const xAt = (index: number) => (months.length <= 1 ? pad.left + innerW / 2 : pad.left + (index / (months.length - 1)) * innerW);
  const yAt = (value: number) => pad.top + ((max - value) / span) * innerH;
  const path = months.map((month, index) => `${index === 0 ? "M" : "L"} ${xAt(index)} ${yAt(month.profit)}`).join(" ");
  const area = months.length
    ? `${path} L ${xAt(months.length - 1)} ${yAt(0)} L ${xAt(0)} ${yAt(0)} Z`
    : "";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label={label}>
      <line x1={pad.left} x2={width - pad.right} y1={yAt(0)} y2={yAt(0)} className="stroke-line" />
      {area ? <path d={area} fill={profitColor} opacity="0.14" /> : null}
      {path ? <path d={path} fill="none" stroke={profitColor} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /> : null}
      {months.map((month, index) => (
        <g key={month.label}>
          <circle cx={xAt(index)} cy={yAt(month.profit)} r="3.5" fill={month.profit < 0 ? "#DC2626" : profitColor} />
          <text x={xAt(index)} y={height - 10} textAnchor="middle" className="fill-muted text-[10px]">
            {month.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ExpenseDonut({
  slices,
  label,
}: {
  slices: { label: string; value: number; display: string; color: string }[];
  label: string;
}) {
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <svg viewBox="0 0 120 120" className="size-36 shrink-0" role="img" aria-label={label}>
        <circle cx="60" cy="60" r={radius} fill="none" className="stroke-surface-muted" strokeWidth="14" />
        {total > 0
          ? slices
              .filter((slice) => slice.value > 0)
              .map((slice) => {
                const length = (slice.value / total) * circumference;
                const element = (
                  <circle
                    key={slice.label}
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth="14"
                    strokeDasharray={`${length} ${circumference - length}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 60 60)"
                  />
                );
                offset += length;
                return element;
              })
          : null}
      </svg>
      <ul className="flex w-full flex-col gap-2 text-sm">
        {slices.map((slice) => (
          <li key={slice.label} className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
            <span className="text-muted">{slice.label}</span>
            <span className="font-medium tabular-nums">{slice.display}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Bar({
  x,
  value,
  yAt,
  width,
  color,
}: {
  x: number;
  value: number;
  yAt: (value: number) => number;
  width: number;
  color: string;
}) {
  const top = Math.min(yAt(value), yAt(0));
  const height = Math.max(1, Math.abs(yAt(value) - yAt(0)));
  return <rect x={x} y={top} width={width} height={height} rx="3" fill={color} />;
}

function Legend({
  salesLabel,
  expensesLabel,
  profitLabel,
}: {
  salesLabel: string;
  expensesLabel: string;
  profitLabel: string;
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted">
      <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: salesColor }} />{salesLabel}</span>
      <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: expenseColor }} />{expensesLabel}</span>
      <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: profitColor }} />{profitLabel}</span>
    </div>
  );
}

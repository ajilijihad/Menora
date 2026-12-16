"use client";

import { useState } from "react";

import type { ProfitPeriod } from "@/lib/reports/profit";

export function ProfitFilters({
  period,
  month,
  year,
  from,
  to,
  labels,
}: {
  period: ProfitPeriod;
  month: string;
  year: number;
  from: string;
  to: string;
  labels: {
    period: string;
    month: string;
    year: string;
    range: string;
    fromMonth: string;
    toMonth: string;
    apply: string;
  };
}) {
  const [current, setCurrent] = useState<ProfitPeriod>(period);

  return (
    <form method="get" className="flex flex-wrap items-end gap-3 rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <label className="w-full sm:w-auto">
        <span className="mb-1.5 block text-sm font-medium">{labels.period}</span>
        <select
          name="period"
          value={current}
          onChange={(event) => setCurrent(event.target.value as ProfitPeriod)}
          className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm sm:w-auto"
        >
          <option value="month">{labels.month}</option>
          <option value="year">{labels.year}</option>
          <option value="range">{labels.range}</option>
        </select>
      </label>
      {current === "month" ? (
        <label className="w-full sm:w-auto">
          <span className="mb-1.5 block text-sm font-medium">{labels.month}</span>
          <input
            type="month"
            name="month"
            defaultValue={month}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm sm:w-auto"
          />
        </label>
      ) : null}
      {current === "year" ? (
        <label className="w-full sm:w-auto">
          <span className="mb-1.5 block text-sm font-medium">{labels.year}</span>
          <input
            type="number"
            name="year"
            min={2000}
            max={2100}
            defaultValue={year}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm sm:w-auto"
          />
        </label>
      ) : null}
      {current === "range" ? (
        <>
          <label className="w-full sm:w-auto">
            <span className="mb-1.5 block text-sm font-medium">{labels.fromMonth}</span>
            <input
              type="month"
              name="from"
              defaultValue={from}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm sm:w-auto"
            />
          </label>
          <label className="w-full sm:w-auto">
            <span className="mb-1.5 block text-sm font-medium">{labels.toMonth}</span>
            <input
              type="month"
              name="to"
              defaultValue={to}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm sm:w-auto"
            />
          </label>
        </>
      ) : null}
      <button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-brand px-5 sm:w-auto text-sm font-semibold text-white hover:bg-brand-hover">
        {labels.apply}
      </button>
    </form>
  );
}

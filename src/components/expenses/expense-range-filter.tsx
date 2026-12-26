"use client";

import { useRef, type ReactNode } from "react";

import { DateRangePicker, type CalendarLabels } from "@/components/ui/date-range-picker";
import type { Locale } from "@/lib/i18n/locales";

export function ExpenseRangeFilter({
  locale,
  from,
  to,
  today,
  fromLabel,
  toLabel,
  applyLabel,
  labels,
  children,
  className,
}: {
  locale: Locale;
  from: string;
  to: string;
  today: string;
  fromLabel: string;
  toLabel: string;
  applyLabel: string;
  labels: CalendarLabels;
  children?: ReactNode;
  className?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} method="get" className={className}>
      <div className={children ? "sm:col-span-2" : undefined}>
        <DateRangePicker
          locale={locale}
          fromLabel={fromLabel}
          toLabel={toLabel}
          from={from}
          to={to}
          today={today}
          required
          applyLabel={applyLabel}
          labels={labels}
          onApply={(range) => {
            const form = formRef.current;
            if (!form) return;
            const fromInput = form.elements.namedItem("from");
            const toInput = form.elements.namedItem("to");
            if (fromInput instanceof HTMLInputElement) fromInput.value = range.from;
            if (toInput instanceof HTMLInputElement) toInput.value = range.to;
            form.requestSubmit();
          }}
        />
      </div>
      {children}
    </form>
  );
}

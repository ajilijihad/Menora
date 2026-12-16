"use client";

import { useMemo, useState } from "react";

import type { CustomersCopy } from "@/lib/i18n/customers-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { BusinessCustomerRecord } from "@/modules/customers/queries";

type Props = {
  locale: Locale;
  copy: CustomersCopy;
  customers: BusinessCustomerRecord[];
};

export function CustomersList({ locale, copy, customers }: Props) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return customers;
    return customers.filter((customer) => {
      const haystack = [customer.name, customer.email ?? "", customer.phone ?? ""]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [customers, query]);

  if (customers.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
        <p className="font-semibold">{copy.emptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {copy.showing.replace("{count}", String(filtered.length))}
        </p>
        <label className="block w-full sm:max-w-sm">
          <span className="sr-only">{copy.searchPlaceholder}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.searchPlaceholder}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
        </label>
      </div>

      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)] md:hidden">
        {filtered.map((customer) => (
          <li key={customer.userId} className="space-y-2 px-4 py-3.5">
            <p className="break-words font-semibold" dir="auto">{customer.name}</p>
            <div className="space-y-0.5 text-sm text-muted">
              {customer.email ? <p className="break-all" dir="auto">{customer.email}</p> : null}
              {customer.phone ? <p dir="ltr" className="text-start">{customer.phone}</p> : null}
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div>
                <dt className="text-muted">{copy.orders}</dt>
                <dd className="text-sm font-semibold tabular-nums">{customer.ordersCount}</dd>
              </div>
              <div>
                <dt className="text-muted">{copy.reservations}</dt>
                <dd className="text-sm font-semibold tabular-nums">{customer.reservationsCount}</dd>
              </div>
              <div>
                <dt className="text-muted">{copy.lastActivity}</dt>
                <dd className="text-sm">{formatWhen(customer.lastActivityAt, locale)}</dd>
              </div>
              <div>
                <dt className="text-muted">{copy.firstSeen}</dt>
                <dd className="text-sm">{formatWhen(customer.firstSeenAt, locale)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)] md:block">
        <div className="scrollbar-brand overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-line bg-surface-muted/50 text-start text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 text-start">{copy.name}</th>
                <th className="px-4 py-3 text-start">{copy.email}</th>
                <th className="px-4 py-3 text-start">{copy.phone}</th>
                <th className="px-4 py-3 text-start">{copy.orders}</th>
                <th className="px-4 py-3 text-start">{copy.reservations}</th>
                <th className="px-4 py-3 text-start">{copy.lastActivity}</th>
                <th className="px-4 py-3 text-start">{copy.firstSeen}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((customer) => (
                <tr key={customer.userId} className="align-top">
                  <td className="px-4 py-3 font-semibold" dir="auto">
                    {customer.name}
                  </td>
                  <td className="px-4 py-3 text-muted" dir="auto">
                    {customer.email ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted" dir="ltr">
                    {customer.phone ?? "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{customer.ordersCount}</td>
                  <td className="px-4 py-3 tabular-nums">{customer.reservationsCount}</td>
                  <td className="px-4 py-3 text-muted">
                    {formatWhen(customer.lastActivityAt, locale)}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {formatWhen(customer.firstSeenAt, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

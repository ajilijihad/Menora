import Link from "next/link";

import type { ExpensesCopy } from "@/lib/i18n/expenses-copy";

export function ExpenseNav({
  locale,
  businessId,
  copy,
  current,
}: {
  locale: string;
  businessId: string;
  copy: ExpensesCopy;
  current: "overview" | "invoices" | "fixed";
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}/expenses`;
  const items = [
    { id: "overview" as const, href: base, label: copy.overview },
    { id: "invoices" as const, href: `${base}/invoices`, label: copy.invoices },
    { id: "fixed" as const, href: `${base}/fixed`, label: copy.fixed },
  ];

  return (
    <nav className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition ${
            current === item.id ? "bg-brand text-white" : "border border-line bg-surface text-muted hover:text-foreground"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

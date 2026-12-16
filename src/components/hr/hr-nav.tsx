import Link from "next/link";

import type { HrCopy } from "@/lib/i18n/hr-copy";

export function HrNav({
  locale,
  businessId,
  copy,
  current,
}: {
  locale: string;
  businessId: string;
  copy: HrCopy;
  current: "overview" | "employees" | "attendance" | "leaves" | "payroll";
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}/hr`;
  const items = [
    { id: "overview" as const, href: base, label: copy.overview },
    { id: "employees" as const, href: `${base}/employees`, label: copy.employees },
    { id: "attendance" as const, href: `${base}/attendance`, label: copy.attendance },
    { id: "leaves" as const, href: `${base}/leaves`, label: copy.leaves },
    { id: "payroll" as const, href: `${base}/payroll`, label: copy.payroll },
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

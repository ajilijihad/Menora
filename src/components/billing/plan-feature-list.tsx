import { Check, X } from "lucide-react";

import type { PlanDisplayItem } from "@/lib/billing/plan-display";

export function PlanFeatureList({ items }: { items: PlanDisplayItem[] }) {
  return (
    <ul className="mt-4 flex flex-1 flex-col gap-2 text-sm">
      {items.map((item) => (
        <li key={item.text} className={`flex items-start gap-2 ${item.included ? "" : "text-muted"}`}>
          {item.included ? (
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
          ) : (
            <X className="mt-0.5 size-4 shrink-0 text-rose-500" aria-hidden="true" />
          )}
          <span className={`min-w-0 flex-1 ${item.included ? "" : "line-through"}`}>{item.text}</span>
          {item.included && item.value ? <span className="shrink-0 font-medium tabular-nums">{item.value}</span> : null}
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";

import { QuickActionsEditor } from "@/components/dashboard/quick-actions-editor";
import {
  DEFAULT_QUICK_ACTIONS,
  QUICK_ACTION_CATALOG,
  type QuickActionId,
} from "@/lib/dashboard/quick-action-catalog";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { TeamFeature } from "@/lib/team/features";

type QuickActionsProps = {
  copy: DashboardCopy;
  locale: string;
  businessId: string;
  base: string;
  /** Features the viewer may open. */
  features: TeamFeature[];
  canAddProduct: boolean;
  /** Saved selection (null = defaults). */
  selectedIds: QuickActionId[] | null;
};

export function QuickActions({
  copy,
  locale,
  businessId,
  base,
  features,
  canAddProduct,
  selectedIds,
}: QuickActionsProps) {
  const allowed = new Set(features);
  const available = QUICK_ACTION_CATALOG.filter(
    (action) => allowed.has(action.feature) && (action.id !== "add_product" || canAddProduct),
  );

  if (available.length === 0) {
    return null;
  }

  const availableIds = available.map((action) => action.id);
  const chosen = new Set<QuickActionId>((selectedIds ?? DEFAULT_QUICK_ACTIONS).filter((id) => availableIds.includes(id)));
  const visible = available.filter((action) => chosen.has(action.id));

  return (
    <section className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 text-sm font-semibold">{copy.quickActions}</h2>
        <QuickActionsEditor
          copy={copy}
          locale={locale}
          businessId={businessId}
          selected={visible.map((action) => action.id)}
          available={availableIds}
        />
      </div>
      {visible.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{copy.qaEmpty}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {visible.map((action) => {
            const Icon = action.icon;
            return (
              <li key={action.id}>
                <Link
                  href={`${base}${action.path}`}
                  className="flex items-center gap-3 rounded-2xl border border-line px-3 py-2.5 text-sm font-medium transition hover:border-brand/30 hover:bg-surface-muted"
                >
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-xl"
                    style={{ backgroundColor: `${action.tone}1A`, color: action.tone }}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 break-words">{action.label(copy)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

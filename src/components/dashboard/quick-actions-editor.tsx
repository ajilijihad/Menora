"use client";

import { Check, Plus, X } from "lucide-react";
import { useId, useState, useTransition } from "react";

import {
  QUICK_ACTION_CATALOG,
  type QuickActionId,
} from "@/lib/dashboard/quick-action-catalog";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import {
  resetQuickActionsAction,
  saveQuickActionsAction,
} from "@/modules/dashboard/quick-actions-actions";

type QuickActionsEditorProps = {
  copy: DashboardCopy;
  locale: string;
  businessId: string;
  selected: QuickActionId[];
  available: QuickActionId[];
};

export function QuickActionsEditor({ copy, locale, businessId, selected, available }: QuickActionsEditorProps) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<QuickActionId[]>(selected);
  const [pending, startTransition] = useTransition();
  const items = QUICK_ACTION_CATALOG.filter((item) => available.includes(item.id));

  function openDialog() {
    setDraft(selected);
    setOpen(true);
  }

  function toggle(id: QuickActionId) {
    setDraft((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  }

  function save() {
    startTransition(async () => {
      // Keep catalog order so the list stays consistent.
      const ordered = QUICK_ACTION_CATALOG.filter((item) => draft.includes(item.id)).map((item) => item.id);
      await saveQuickActionsAction(businessId, ordered, locale);
      setOpen(false);
    });
  }

  function reset() {
    startTransition(async () => {
      await resetQuickActionsAction(businessId, locale);
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label={copy.qaCustomize}
        title={copy.qaCustomize}
        className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted transition lg:size-7 hover:border-brand/40 hover:bg-brand/10 hover:text-brand"
      >
        <Plus className="size-4" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-2 sm:items-center sm:p-4">
          <button
            type="button"
            aria-label={copy.qaCancel}
            className="absolute inset-0 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[calc(100dvh-1rem)] w-full max-w-2xl flex-col rounded-3xl border border-line bg-surface p-4 sm:max-h-[85dvh] sm:p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-semibold">
                  {copy.qaCustomize}
                </h2>
                <p className="mt-1 text-sm text-muted">{copy.qaCustomizeHint}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.qaCancel}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted sm:size-8"
              >
                <X className="size-4" />
              </button>
            </div>

            <ul className="mt-4 grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto overscroll-contain min-[420px]:grid-cols-2 sm:grid-cols-3">
              {items.map((item) => {
                const Icon = item.icon;
                const checked = draft.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggle(item.id)}
                      className={`flex h-full w-full items-center gap-2.5 rounded-2xl border px-2.5 py-2.5 text-start text-sm font-medium transition ${
                        checked ? "border-brand/50 bg-brand/10" : "border-line hover:bg-surface-muted"
                      }`}
                    >
                      <span
                        className="grid size-8 shrink-0 place-items-center rounded-xl"
                        style={{ backgroundColor: `${item.tone}1A`, color: item.tone }}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 text-[13px] leading-tight">{item.label(copy)}</span>
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                          checked ? "border-brand bg-brand text-white" : "border-line"
                        }`}
                      >
                        {checked ? <Check className="size-3" /> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex shrink-0 flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-muted">
                {copy.qaSelected.replace("{count}", String(draft.filter((id) => available.includes(id)).length))}
              </span>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={reset}
                  disabled={pending}
                  className="h-10 flex-1 rounded-full border border-line px-4 text-sm text-muted hover:bg-surface-muted disabled:opacity-60 sm:flex-none"
                >
                  {copy.qaReset}
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={pending}
                  className="h-10 flex-1 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 sm:flex-none"
                >
                  {pending ? copy.qaSaving : copy.qaSave}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

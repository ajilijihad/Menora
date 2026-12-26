"use client";

import { Plus, X } from "lucide-react";
import { useId, useState } from "react";

import { HrEmployeeForm } from "@/components/hr/hr-employee-form";
import type { HrCopy } from "@/lib/i18n/hr-copy";

export function HrAddEmployeeDialog({
  locale,
  businessId,
  copy,
  exponent,
  currency,
  initialOpen,
}: {
  locale: string;
  businessId: string;
  copy: HrCopy;
  exponent: number;
  currency: string;
  initialOpen: boolean;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(initialOpen);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
      >
        <Plus className="size-4" aria-hidden="true" />
        {copy.addEmployee}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button type="button" aria-label={copy.cancel} className="absolute inset-0 cursor-default" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id={titleId} className="text-lg font-semibold">{copy.addEmployee}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.cancel}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pe-1">
              <HrEmployeeForm
                locale={locale}
                businessId={businessId}
                copy={copy}
                exponent={exponent}
                currency={currency}
                embedded
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { KeyRound } from "lucide-react";
import { useId, useState } from "react";

import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { ConfirmForm } from "@/components/menu/confirm-form";
import type { HrCopy } from "@/lib/i18n/hr-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  createHrEmployeeAccountAction,
  removeHrEmployeeAccountAction,
  resetHrEmployeePasswordAction,
} from "@/modules/hr/actions";
import type { HrEmployeeRecord } from "@/modules/hr/queries";

export function HrEmployeeAccountDialog({
  locale,
  businessId,
  employee,
  copy,
  returnTo = "/employees",
  teamRoles = [],
  teamRoleLabel,
  noRoleLabel,
  iconOnly = false,
}: {
  locale: Locale;
  businessId: string;
  employee: HrEmployeeRecord;
  copy: HrCopy;
  returnTo?: string;
  teamRoles?: { id: string; name: string }[];
  teamRoleLabel?: string;
  noRoleLabel?: string;
  iconOnly?: boolean;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const accountLabel = employee.hasAccount ? copy.manageAccount : copy.createAccount;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={iconOnly ? accountLabel : undefined}
        title={iconOnly ? accountLabel : undefined}
        className={
          iconOnly
            ? "grid size-10 place-items-center rounded-full border border-brand/30 bg-brand/10 text-brand transition hover:bg-brand/15"
            : "inline-flex h-10 items-center rounded-full border border-brand/30 bg-brand/10 px-3 text-sm font-medium text-brand transition hover:bg-brand/15"
        }
      >
        {iconOnly ? <KeyRound className="size-4" aria-hidden="true" /> : accountLabel}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button
            type="button"
            aria-label={copy.cancel}
            className="absolute inset-0 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-semibold">
                  {copy.accountTitle}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {locale === "ar" && employee.fullNameAr ? employee.fullNameAr : locale === "fr" && employee.fullNameFr ? employee.fullNameFr : employee.fullName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 shrink-0 items-center rounded-full border border-line px-3 text-sm text-muted hover:bg-surface-muted sm:h-9"
              >
                {copy.cancel}
              </button>
            </div>

            {employee.hasAccount ? (
              <div className="mt-4 space-y-4">
                <p className="rounded-2xl border border-line bg-surface-muted/40 px-3 py-2 text-sm">
                  {copy.accountReady}
                  <span className="mt-1 block font-semibold tabular-nums">{employee.loginUsername}</span>
                </p>
                <form action={resetHrEmployeePasswordAction} className="space-y-3">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="businessId" value={businessId} />
                  <input type="hidden" name="employeeId" value={employee.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">{copy.loginPassword}</span>
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">{copy.confirmPassword}</span>
                    <input
                      name="confirmPassword"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                    />
                  </label>
                  <p className="text-xs text-muted">{copy.passwordHint}</p>
                  <HrSubmitButton idleLabel={copy.resetPassword} pendingLabel={copy.resettingPassword} />
                </form>
                <ConfirmForm
                  action={removeHrEmployeeAccountAction}
                  title={copy.removeAccountTitle}
                  description={copy.removeAccountBody}
                  confirmLabel={copy.removeAccount}
                  cancelLabel={copy.cancel}
                  pendingLabel={copy.removingAccount}
                  triggerLabel={copy.removeAccount}
                  fields={{ locale, businessId, employeeId: employee.id, returnTo }}
                />
              </div>
            ) : (
              <form action={createHrEmployeeAccountAction} className="mt-4 space-y-3">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="businessId" value={businessId} />
                <input type="hidden" name="employeeId" value={employee.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <p className="text-sm text-muted">{copy.accountDescription}</p>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">{copy.loginUsername}</span>
                  <input
                    name="username"
                    required
                    minLength={3}
                    maxLength={40}
                    autoComplete="off"
                    spellCheck={false}
                    defaultValue={employee.employeeCode?.toLowerCase() || ""}
                    placeholder="sara.ahmed"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                  />
                  <span className="mt-1 block text-xs text-muted">{copy.loginUsernameHint}</span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">{copy.loginPassword}</span>
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">{copy.confirmPassword}</span>
                  <input
                    name="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                  />
                  <span className="mt-1 block text-xs text-muted">{copy.passwordHint}</span>
                </label>
                {teamRoles.length > 0 ? (
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">
                      {teamRoleLabel ?? "Team role"}
                    </span>
                    <select
                      name="teamRoleId"
                      defaultValue={employee.teamRoleId ?? "none"}
                      className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                    >
                      <option value="none">{noRoleLabel ?? "No role"}</option>
                      {teamRoles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                <HrSubmitButton idleLabel={copy.createAccountSubmit} pendingLabel={copy.creatingAccount} />
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

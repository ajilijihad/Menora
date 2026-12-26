"use client";

import { X } from "lucide-react";
import { useId, useState } from "react";

import { ConfirmForm } from "@/components/menu/confirm-form";
import { TeamRoleForm } from "@/components/team/team-role-form";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { Locale } from "@/lib/i18n/locales";
import { deleteTeamRoleAction } from "@/modules/team/actions";
import type { TeamRoleRecord } from "@/modules/team/queries";

export function TeamRolesList({
  locale,
  businessId,
  copy,
  roles,
  initialRoleId,
  initialAdd,
}: {
  locale: Locale;
  businessId: string;
  copy: TeamCopy;
  roles: TeamRoleRecord[];
  initialRoleId: string | null;
  initialAdd: boolean;
}) {
  const titleId = useId();
  const [openId, setOpenId] = useState<string | "new" | null>(() => {
    if (initialAdd) return "new";
    if (initialRoleId && roles.some((role) => role.id === initialRoleId)) return initialRoleId;
    return null;
  });
  const editing = openId && openId !== "new" ? roles.find((role) => role.id === openId) ?? null : null;
  const creating = openId === "new";

  return (
    <>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpenId("new")}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addRole}
        </button>
      </div>

      {roles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line px-6 py-12 text-center">
          <h2 className="text-lg font-semibold">{copy.emptyTitle}</h2>
          <p className="mt-2 text-sm text-muted">{copy.emptyDescription}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line">
          <div className="scrollbar-brand overflow-x-auto">
            <table className="w-full min-w-[30rem] text-sm">
              <thead className="bg-surface-muted/40 text-muted">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">{copy.name}</th>
                  <th className="px-4 py-3 text-start font-medium">{copy.permissions}</th>
                  <th className="px-4 py-3 text-start font-medium">{copy.staffCount}</th>
                  <th className="px-4 py-3 text-end font-medium" />
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr key={role.id} className="border-t border-line">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setOpenId(role.id)}
                        className="font-semibold text-brand hover:underline"
                      >
                        {role.name}
                      </button>
                      {role.description ? <p className="mt-0.5 text-xs text-muted">{role.description}</p> : null}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-muted">{role.permissions.length}</td>
                    <td className="px-4 py-3 tabular-nums">{role.staffCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenId(role.id)}
                          className="text-sm font-medium text-brand hover:underline"
                        >
                          {copy.editRole}
                        </button>
                        <ConfirmForm
                          action={deleteTeamRoleAction}
                          title={copy.deleteRoleTitle}
                          description={copy.deleteRoleBody}
                          confirmLabel={copy.deleteRole}
                          cancelLabel={copy.cancel}
                          pendingLabel={copy.deleting}
                          triggerLabel={copy.deleteRole}
                          fields={{ locale, businessId, roleId: role.id }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {creating || editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button
            type="button"
            aria-label={copy.cancel}
            className="absolute inset-0 cursor-default"
            onClick={() => setOpenId(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={titleId} className="truncate text-lg font-semibold">
                  {editing ? copy.editRole : copy.addRole}
                </h2>
                {editing ? <p className="mt-0.5 truncate text-sm text-muted">{editing.name}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label={copy.cancel}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pe-1">
              <TeamRoleForm
                key={editing?.id ?? "new"}
                locale={locale}
                businessId={businessId}
                copy={copy}
                roleId={editing?.id}
                name={editing?.name}
                description={editing?.description}
                permissions={editing?.permissions ?? []}
                embedded
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

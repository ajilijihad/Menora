"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { ConfirmForm } from "@/components/menu/confirm-form";
import { TeamRoleForm } from "@/components/team/team-role-form";
import { TeamRoleGlyph } from "@/components/team/team-role-icon";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  inferTeamRoleIcon,
  parseTeamRoleIcon,
  roleIconPendingKey,
  roleIconStorageKey,
  type TeamRoleIcon,
} from "@/lib/team/role-icons";
import { deleteTeamRoleAction } from "@/modules/team/actions";
import type { TeamRoleRecord } from "@/modules/team/queries";

function readStoredIcon(businessId: string, role: TeamRoleRecord): TeamRoleIcon | null {
  try {
    const stored = parseTeamRoleIcon(localStorage.getItem(roleIconStorageKey(businessId, role.id)));
    if (stored) return stored;
    const pending = parseTeamRoleIcon(localStorage.getItem(roleIconPendingKey(businessId, role.name)));
    if (!pending) return null;
    localStorage.setItem(roleIconStorageKey(businessId, role.id), pending);
    localStorage.removeItem(roleIconPendingKey(businessId, role.name));
    return pending;
  } catch {
    return null;
  }
}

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
  const [storedIcons, setStoredIcons] = useState<Record<string, TeamRoleIcon>>({});
  const editing = openId && openId !== "new" ? roles.find((role) => role.id === openId) ?? null : null;
  const creating = openId === "new";

  useEffect(() => {
    const next: Record<string, TeamRoleIcon> = {};
    for (const role of roles) {
      if (role.icon) continue;
      const stored = readStoredIcon(businessId, role);
      if (stored) next[role.id] = stored;
    }
    setStoredIcons(next);
  }, [businessId, roles]);

  function iconFor(role: TeamRoleRecord): TeamRoleIcon {
    return role.icon ?? storedIcons[role.id] ?? inferTeamRoleIcon(role.name);
  }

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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((role) => {
            const icon = iconFor(role);
            return (
              <article
                key={role.id}
                className="flex flex-col items-center rounded-[1.75rem] border border-line bg-surface px-4 pb-4 pt-5 text-center shadow-[var(--shadow-card)]"
              >
                <span className="grid aspect-square w-[78%] max-w-40 place-items-center rounded-[1.6rem] bg-brand/10 text-brand">
                  <TeamRoleGlyph icon={icon} className="size-12" />
                </span>
                <button
                  type="button"
                  onClick={() => setOpenId(role.id)}
                  className="mt-3 text-2xl font-bold tracking-tight hover:text-brand"
                >
                  {role.name}
                </button>
                {role.description ? <p className="mt-1 text-xs text-muted">{role.description}</p> : null}
                <dl className="mt-3 grid w-full grid-cols-2 gap-2">
                  <div className="rounded-xl bg-surface-muted px-2 py-2">
                    <dt className="text-[11px] leading-4 text-muted">{copy.permissions}</dt>
                    <dd className="mt-0.5 text-lg font-semibold tabular-nums">{role.permissions.length}</dd>
                  </div>
                  <div className="rounded-xl bg-surface-muted px-2 py-2">
                    <dt className="text-[11px] leading-4 text-muted">{copy.staffCount}</dt>
                    <dd className="mt-0.5 text-lg font-semibold tabular-nums">{role.staffCount}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setOpenId(role.id)}
                    aria-label={copy.editRole}
                    title={copy.editRole}
                    className="grid size-8 place-items-center text-brand transition hover:opacity-70"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <ConfirmForm
                    action={deleteTeamRoleAction}
                    title={copy.deleteRoleTitle}
                    description={copy.deleteRoleBody}
                    confirmLabel={copy.deleteRole}
                    cancelLabel={copy.cancel}
                    pendingLabel={copy.deleting}
                    triggerLabel={copy.deleteRole}
                    trigger={<Trash2 className="size-4" aria-hidden="true" />}
                    triggerClassName="grid size-8 place-items-center text-red-500 transition hover:opacity-70"
                    fields={{ locale, businessId, roleId: role.id }}
                  />
                </div>
              </article>
            );
          })}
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
            <TeamRoleForm
              key={editing?.id ?? "new"}
              locale={locale}
              businessId={businessId}
              copy={copy}
              roleId={editing?.id}
              name={editing?.name}
              description={editing?.description}
              icon={editing ? iconFor(editing) : "users"}
              permissions={editing?.permissions ?? []}
              embedded
              title={editing ? copy.editRole : copy.addRole}
              subtitle={editing?.name}
              titleId={titleId}
              onClose={() => setOpenId(null)}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

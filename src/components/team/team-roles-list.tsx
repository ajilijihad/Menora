import Link from "next/link";

import { ConfirmForm } from "@/components/menu/confirm-form";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { Locale } from "@/lib/i18n/locales";
import { deleteTeamRoleAction } from "@/modules/team/actions";
import type { TeamRoleRecord } from "@/modules/team/queries";

export function TeamRolesList({
  locale,
  businessId,
  copy,
  roles,
}: {
  locale: Locale;
  businessId: string;
  copy: TeamCopy;
  roles: TeamRoleRecord[];
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}/team`;

  if (roles.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line px-6 py-12 text-center">
        <h2 className="text-lg font-semibold">{copy.emptyTitle}</h2>
        <p className="mt-2 text-sm text-muted">{copy.emptyDescription}</p>
        <Link
          href={`${base}/new`}
          className="mt-5 inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addRole}
        </Link>
      </div>
    );
  }

  return (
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
                <Link href={`${base}/${role.id}`} className="font-semibold text-brand hover:underline">
                  {role.name}
                </Link>
                {role.description ? (
                  <p className="mt-0.5 text-xs text-muted">{role.description}</p>
                ) : null}
              </td>
              <td className="px-4 py-3 tabular-nums text-muted">{role.permissions.length}</td>
              <td className="px-4 py-3 tabular-nums">{role.staffCount}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Link
                    href={`${base}/${role.id}`}
                    className="text-sm font-medium text-brand hover:underline"
                  >
                    {copy.editRole}
                  </Link>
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
  );
}

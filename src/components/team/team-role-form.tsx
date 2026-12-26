import Link from "next/link";

import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { TeamPermissionMatrix } from "@/components/team/team-permission-matrix";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { TeamPermissionKey } from "@/lib/team/features";
import { saveTeamRoleAction } from "@/modules/team/actions";

export function TeamRoleForm({
  locale,
  businessId,
  copy,
  roleId,
  name,
  description,
  permissions,
  embedded = false,
}: {
  locale: Locale;
  businessId: string;
  copy: TeamCopy;
  roleId?: string;
  name?: string;
  description?: string | null;
  permissions: TeamPermissionKey[];
  embedded?: boolean;
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}/team`;

  return (
    <form action={saveTeamRoleAction} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      {roleId ? <input type="hidden" name="roleId" value={roleId} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-1">
          <span className="mb-1.5 block text-sm font-medium">{copy.name}</span>
          <input
            name="name"
            required
            maxLength={80}
            defaultValue={name ?? ""}
            placeholder={copy.namePlaceholder}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          />
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1.5 block text-sm font-medium">{copy.roleDescription}</span>
          <input
            name="description"
            maxLength={400}
            defaultValue={description ?? ""}
            placeholder={copy.descriptionPlaceholder}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          />
        </label>
      </div>

      <TeamPermissionMatrix copy={copy} initial={permissions} />

      <div className="flex flex-wrap items-center gap-3">
        <HrSubmitButton
          idleLabel={copy.save}
          pendingLabel={roleId ? copy.saving : copy.creating}
        />
        {embedded ? null : (
          <Link
            href={base}
            className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium hover:bg-surface-muted"
          >
            {copy.cancel}
          </Link>
        )}
      </div>
    </form>
  );
}

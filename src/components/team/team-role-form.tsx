"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { TeamPermissionMatrix } from "@/components/team/team-permission-matrix";
import { TeamRoleGlyph } from "@/components/team/team-role-icon";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { TeamPermissionKey } from "@/lib/team/features";
import {
  inferTeamRoleIcon,
  parseTeamRoleIcon,
  roleIconPendingKey,
  roleIconStorageKey,
  teamRoleIcons,
  type TeamRoleIcon,
} from "@/lib/team/role-icons";
import { saveTeamRoleAction } from "@/modules/team/actions";

export function TeamRoleForm({
  locale,
  businessId,
  copy,
  roleId,
  name,
  description,
  icon,
  permissions,
  embedded = false,
  title,
  subtitle,
  titleId,
  onClose,
}: {
  locale: Locale;
  businessId: string;
  copy: TeamCopy;
  roleId?: string;
  name?: string;
  description?: string | null;
  icon?: TeamRoleIcon | null;
  permissions: TeamPermissionKey[];
  embedded?: boolean;
  title?: string;
  subtitle?: string | null;
  titleId?: string;
  onClose?: () => void;
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}/team`;
  const [selected, setSelected] = useState<TeamRoleIcon>(icon ?? inferTeamRoleIcon(name ?? "") ?? "users");

  return (
    <form
      action={saveTeamRoleAction}
      className={embedded ? "flex min-h-0 flex-1 flex-col" : "space-y-5"}
      onSubmit={(event) => {
        const data = new FormData(event.currentTarget);
        const chosen = parseTeamRoleIcon(data.get("icon")) ?? selected;
        const roleName = String(data.get("name") ?? "").trim();
        try {
          if (roleId) localStorage.setItem(roleIconStorageKey(businessId, roleId), chosen);
          else if (roleName) localStorage.setItem(roleIconPendingKey(businessId, roleName), chosen);
        } catch {
          // The card still shows the saved icon when the column exists.
        }
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      {roleId ? <input type="hidden" name="roleId" value={roleId} /> : null}

      {embedded ? (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-lg font-semibold">
              {title}
            </h2>
            {subtitle ? <p className="mt-0.5 truncate text-sm text-muted">{subtitle}</p> : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <HrSubmitButton idleLabel={copy.save} pendingLabel={roleId ? copy.saving : copy.creating} />
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.cancel}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      <div className={embedded ? "mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto pe-1" : "contents"}>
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

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{copy.roleIcon}</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {teamRoleIcons.map((item) => {
              const active = selected === item;
              return (
                <label
                  key={item}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-1.5 py-2 text-center text-[11px] leading-4 ${
                    active ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface text-muted hover:border-brand/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="icon"
                    value={item}
                    checked={active}
                    onChange={() => setSelected(item)}
                    className="sr-only"
                  />
                  <TeamRoleGlyph icon={item} className="size-5" />
                  <span>{copy.roleIcons[item]}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <TeamPermissionMatrix copy={copy} initial={permissions} />

        {embedded ? null : (
          <div className="flex flex-wrap items-center gap-3">
            <HrSubmitButton idleLabel={copy.save} pendingLabel={roleId ? copy.saving : copy.creating} />
            <Link
              href={base}
              className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium hover:bg-surface-muted"
            >
              {copy.cancel}
            </Link>
          </div>
        )}
      </div>
    </form>
  );
}

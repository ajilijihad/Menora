import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import type { HrCopy } from "@/lib/i18n/hr-copy";
import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { Locale } from "@/lib/i18n/locales";
import { assignEmployeeTeamRoleAction } from "@/modules/team/actions";

export function HrEmployeeTeamRole({
  locale,
  businessId,
  employeeId,
  teamRoleId,
  roles,
  hrCopy,
  teamCopy,
  returnTo,
}: {
  locale: Locale;
  businessId: string;
  employeeId: string;
  teamRoleId: string | null;
  roles: { id: string; name: string }[];
  hrCopy: HrCopy;
  teamCopy: TeamCopy;
  returnTo: string;
}) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
      <h2 className="text-base font-semibold">{teamCopy.assignRole}</h2>
      <p className="mt-1 text-sm text-muted">{teamCopy.description}</p>
      <form action={assignEmployeeTeamRoleAction} className="mt-4 flex flex-wrap items-end gap-3">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={businessId} />
        <input type="hidden" name="employeeId" value={employeeId} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <label className="min-w-0 flex-1 basis-48">
          <span className="mb-1.5 block text-sm font-medium">{teamCopy.assignRole}</span>
          <select
            name="teamRoleId"
            defaultValue={teamRoleId ?? "none"}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          >
            <option value="none">{teamCopy.noRole}</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
        <HrSubmitButton idleLabel={hrCopy.save} pendingLabel={hrCopy.saving} />
      </form>
    </section>
  );
}

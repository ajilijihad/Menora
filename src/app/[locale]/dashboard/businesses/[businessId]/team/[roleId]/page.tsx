import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ConfirmForm } from "@/components/menu/confirm-form";
import { TeamRoleForm } from "@/components/team/team-role-form";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { teamNotice } from "@/lib/team/notice";
import { getMyBusiness } from "@/modules/businesses/queries";
import { deleteTeamRoleAction } from "@/modules/team/actions";
import { getTeamRole } from "@/modules/team/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; roleId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).team.editRole, robots: { index: false, follow: false } };
}

export default function EditTeamRolePage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <EditTeamRoleContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditTeamRoleContent({ params, searchParams }: PageProps) {
  const { locale, businessId, roleId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const role = await getTeamRole(business.id, roleId);
  if (!role) notFound();

  const copy = getDictionary(locale).team;
  const query = await searchParams;
  const notice = teamNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const base = `/${locale}/dashboard/businesses/${business.id}/team`;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={base} className="text-sm font-medium text-brand hover:underline">
            {copy.back}
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{copy.editRole}</h1>
          <p className="mt-1 text-sm text-muted">
            {role.name}
            {role.staffCount > 0 ? ` · ${copy.staffCount}: ${role.staffCount}` : null}
          </p>
        </div>
        <ConfirmForm
          action={deleteTeamRoleAction}
          title={copy.deleteRoleTitle}
          description={copy.deleteRoleBody}
          confirmLabel={copy.deleteRole}
          cancelLabel={copy.cancel}
          pendingLabel={copy.deleting}
          triggerLabel={copy.deleteRole}
          fields={{ locale, businessId: business.id, roleId: role.id }}
        />
      </div>
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <div className="rounded-3xl border border-line bg-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
        <TeamRoleForm
          locale={locale}
          businessId={business.id}
          copy={copy}
          roleId={role.id}
          name={role.name}
          description={role.description}
          permissions={role.permissions}
        />
      </div>
    </main>
  );
}

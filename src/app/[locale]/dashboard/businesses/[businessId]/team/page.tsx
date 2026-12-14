import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { TeamRolesList } from "@/components/team/team-roles-list";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { teamNotice } from "@/lib/team/notice";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listTeamRoles } from "@/modules/team/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).team.title, robots: { index: false, follow: false } };
}

export default function TeamRolesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <TeamRolesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TeamRolesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).team;
  const query = await searchParams;
  const notice = teamNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const roles = await listTeamRoles(business.id);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-1 text-sm text-muted">{copy.description}</p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/team/new`}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addRole}
        </Link>
      </div>
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <TeamRolesList locale={locale} businessId={business.id} copy={copy} roles={roles} />
    </main>
  );
}

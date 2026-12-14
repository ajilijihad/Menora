import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrEmployeesList } from "@/components/hr/hr-employees-list";
import { HrNav } from "@/components/hr/hr-nav";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listHrEmployees } from "@/modules/hr/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { listTeamRoleOptions } from "@/modules/team/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.employees, robots: { index: false, follow: false } };
}

export default function HrEmployeesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <HrEmployeesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrEmployeesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.hr;
  const query = await searchParams;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const [employees, currency, teamRoles] = await Promise.all([
    listHrEmployees(business.id),
    businessCurrency(business.id),
    listTeamRoleOptions(business.id),
  ]);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.employees}</h1>
          <p className="mt-1 text-sm text-muted">{copy.description}</p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/hr/employees/new`}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addEmployee}
        </Link>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="employees" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <HrEmployeesList
        locale={locale}
        businessId={business.id}
        copy={copy}
        employees={employees}
        currency={currency}
        teamRoles={teamRoles}
        teamRoleLabel={dict.team.assignRole}
        noRoleLabel={dict.team.noRole}
      />
    </main>
  );
}

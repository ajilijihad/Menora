import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrNav } from "@/components/hr/hr-nav";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { currentMonthStart, todayIso } from "@/lib/hr/schema";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listHrEmployees, listHrLeaves, listHrPayslips } from "@/modules/hr/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.title, robots: { index: false, follow: false } };
}

export default function HrPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <HrOverview params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrOverview({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).hr;
  const query = await searchParams;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = currentMonthStart();
  const today = todayIso();

  const [employees, leaves, payslips, currency] = await Promise.all([
    listHrEmployees(business.id),
    listHrLeaves(business.id),
    listHrPayslips(business.id, month),
    businessCurrency(business.id),
  ]);

  const active = employees.filter((employee) => employee.status === "active").length;
  const onLeave = leaves.filter(
    (leave) => leave.status === "approved" && leave.startDate <= today && leave.endDate >= today,
  ).length;
  const pending = leaves.filter((leave) => leave.status === "pending").length;
  const payrollTotal = payslips.reduce((sum, slip) => sum + slip.netCents, 0);
  const base = `/${locale}/dashboard/businesses/${business.id}/hr`;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="overview" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={copy.activeEmployees} value={String(active)} href={`${base}/employees`} />
        <StatCard label={copy.onLeaveToday} value={String(onLeave)} href={`${base}/leaves`} />
        <StatCard label={copy.pendingLeaves} value={String(pending)} href={`${base}/leaves`} />
        <StatCard label={copy.monthPayroll} value={formatMoney(payrollTotal, currency, locale) || "0"} href={`${base}/payroll`} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`${base}/employees/new`}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addEmployee}
        </Link>
        <Link
          href={`${base}/attendance`}
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium hover:bg-surface-muted"
        >
          {copy.attendance}
        </Link>
        <Link
          href={`${base}/payroll`}
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium hover:bg-surface-muted"
        >
          {copy.payroll}
        </Link>
      </div>
    </main>
  );
}

function StatCard({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <Link href={href} className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] transition hover:border-brand/40">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </Link>
  );
}

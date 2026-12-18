import type { Metadata } from "next";
import { CalendarClock, ChevronRight, Plus, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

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
  const pendingLeaves = leaves
    .filter((leave) => leave.status === "pending")
    .sort((left, right) => left.startDate.localeCompare(right.startDate))
    .slice(0, 5);
  const team = [...employees]
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .slice(0, 6);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{copy.description}</p>
        </div>
        <Link
          href={`${base}/employees/new`}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          <Plus className="size-4" aria-hidden="true" />
          {copy.addEmployee}
        </Link>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="overview" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users className="size-4" />} label={copy.activeEmployees} value={String(active)} href={`${base}/employees`} />
        <StatCard icon={<CalendarClock className="size-4" />} label={copy.onLeaveToday} value={String(onLeave)} href={`${base}/leaves`} />
        <StatCard
          icon={<CalendarClock className="size-4" />}
          label={copy.pendingLeaves}
          value={String(pending)}
          href={`${base}/leaves`}
          highlight={pending > 0}
        />
        <StatCard
          icon={<Wallet className="size-4" />}
          label={copy.monthPayroll}
          value={formatMoney(payrollTotal, currency, locale) || "0"}
          href={`${base}/payroll`}
        />
      </div>

      {employees.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">{copy.emptyEmployees}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">{copy.emptyEmployeesBody}</p>
        </section>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <section className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
            <PanelHeader title={copy.needsAttention} href={`${base}/leaves`} label={copy.viewAll} />
            {pendingLeaves.length === 0 ? (
              <p className="mt-4 text-sm text-muted">{copy.noPendingLeaves}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {pendingLeaves.map((leave) => (
                  <li key={leave.id} className="flex items-center justify-between gap-3 py-3 first:pt-1">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{leave.employeeName}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {copy.leaveTypes[leave.leaveType]} · {leave.startDate} – {leave.endDate}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                      {copy.leaveStatuses.pending}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
            <PanelHeader title={copy.yourTeam} href={`${base}/employees`} label={copy.viewAll} />
            <ul className="mt-3 divide-y divide-line">
              {team.map((employee) => {
                const name = locale === "ar" && employee.fullNameAr ? employee.fullNameAr : employee.fullName;
                return (
                  <li key={employee.id}>
                    <Link href={`${base}/employees/${employee.id}`} className="flex items-center gap-3 py-3 first:pt-1 hover:text-brand">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-xs font-semibold">
                        {name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{name}</span>
                        <span className="block truncate text-xs text-muted">{employee.jobTitle}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">{copy.statuses[employee.status]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}

function PanelHeader({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
        {label}
        <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
      </Link>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  href,
  highlight = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-3xl border bg-surface p-4 shadow-[var(--shadow-card)] transition hover:border-brand/40 ${
        highlight ? "border-amber-400/70" : "border-line"
      }`}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-2xl ${
          highlight ? "bg-amber-500/15 text-amber-600 dark:text-amber-300" : "bg-brand/10 text-brand"
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block break-words text-xl font-semibold tabular-nums leading-tight">{value}</span>
        <span className="mt-0.5 block text-xs text-muted">{label}</span>
      </span>
    </Link>
  );
}

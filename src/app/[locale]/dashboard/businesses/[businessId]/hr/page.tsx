import type { Metadata } from "next";
import { CalendarClock, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { Notice } from "@/components/auth/notice";
import { HrAddEmployeeDialog } from "@/components/hr/hr-add-employee-dialog";
import { HrNav } from "@/components/hr/hr-nav";
import { HrStaffBoard } from "@/components/hr/hr-staff-board";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { currentMonthStart, monthEnd, todayIso } from "@/lib/hr/schema";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listHrAbsences, listHrEmployees, listHrLeaves, listHrPayslips } from "@/modules/hr/queries";
import { listTeamRoleOptions } from "@/modules/team/queries";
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
          <LoadingState fill />
        </main>
      }
    >
      <HrOverview params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrOverview({ params, searchParams }: PageProps) {
  const [{ locale, businessId }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const loading = preload(businessId, (id) => {
    const current = currentMonthStart();
    return Promise.all([
      listHrEmployees(id),
      listHrLeaves(id),
      listHrPayslips(id, current),
      listHrAbsences(id, current, monthEnd(current)),
      businessCurrency(id),
      listTeamRoleOptions(id),
    ]);
  });
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.hr;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = currentMonthStart();
  const today = todayIso();

  const [employees, leaves, payslips, absences, currency, teamRoles] = await loading;

  const active = employees.filter((employee) => employee.status === "active").length;
  const onLeave = leaves.filter(
    (leave) => leave.status === "approved" && leave.startDate <= today && leave.endDate >= today,
  ).length;
  const pending = leaves.filter((leave) => leave.status === "pending").length;
  const payrollTotal = payslips.reduce((sum, slip) => sum + slip.netCents, 0);
  const base = `/${locale}/dashboard/businesses/${business.id}/hr`;
  const panel =
    query.panel === "absences" || query.panel === "leave" || query.panel === "payroll" || query.panel === "edit"
      ? query.panel
      : null;
  const staffId = typeof query.staff === "string" ? query.staff : null;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{copy.description}</p>
        </div>
        <HrAddEmployeeDialog
          locale={locale}
          businessId={business.id}
          copy={copy}
          exponent={currencyExponent(currency) ?? 2}
          currency={currency}
          initialOpen={query.add === "1"}
        />
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="overview" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users className="size-4" />} label={copy.activeEmployees} value={String(active)} href={base} />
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
        <HrStaffBoard
          locale={locale}
          businessId={business.id}
          copy={copy}
          today={today}
          month={month}
          currency={currency}
          initialStaffId={staffId}
          initialPanel={panel}
          teamRoles={teamRoles}
          teamRoleLabel={dict.team.assignRole}
          noRoleLabel={dict.team.noRole}
          employees={employees}
          absences={absences.flatMap((item) =>
            item.status === "absent" || item.status === "half_day"
              ? [{ id: item.id, employeeId: item.employeeId, workDate: item.workDate, status: item.status, notes: item.notes }]
              : [],
          )}
          leaves={leaves.map((leave) => ({
            id: leave.id,
            employeeId: leave.employeeId,
            leaveType: leave.leaveType,
            startDate: leave.startDate,
            endDate: leave.endDate,
            days: leave.days,
            status: leave.status,
          }))}
          payslips={payslips.map((slip) => ({
            id: slip.id,
            employeeId: slip.employeeId,
            baseSalaryCents: slip.baseSalaryCents,
            allowancesCents: slip.allowancesCents,
            bonusesCents: slip.bonusesCents,
            overtimeCents: slip.overtimeCents,
            deductionsCents: slip.deductionsCents,
            advancesCents: slip.advancesCents,
            unpaidLeaveCents: slip.unpaidLeaveCents,
            netCents: slip.netCents,
            status: slip.status,
          }))}
        />
      )}
    </main>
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

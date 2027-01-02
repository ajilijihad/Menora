import { BarChart3, Building2, ExternalLink, Link2, MoreHorizontal, Plus, Store, Timer } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { BusinessStats } from "@/components/dashboard/business-stats";
import { DismissibleDetails } from "@/components/dashboard/dismissible-details";
import { SetupProgress } from "@/components/business/setup-progress";
import { LoadingState } from "@/components/states/loading-state";
import { statusActionClassName } from "@/components/states/status-panel";
import { messageFromQuery } from "@/lib/auth/messages";
import { canEditBusiness } from "@/lib/businesses/access";
import { businessMediaUrl } from "@/lib/businesses/media-url";
import { messageFromBusinessQuery } from "@/lib/businesses/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";
import { businessPlanUsage } from "@/modules/billing/queries";
import { listMyBusinesses, loadBusinessCardStats } from "@/modules/businesses/queries";
import {
  listMyStaffAssignments,
  resolveStaffLandingPath,
} from "@/modules/team/queries";

type DashboardPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: DashboardPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  return { title: getDictionary(locale).dashboard.title, robots: { index: false, follow: false } };
}

export default function DashboardPage({ params, searchParams }: DashboardPageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState fill />
      }
    >
      <DashboardContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({
  params,
  searchParams,
}: {
  params: DashboardPageProps["params"];
  searchParams: DashboardPageProps["searchParams"];
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const query = await searchParams;
  const dict = getDictionary(locale);
  const copy = dict.business;
  const home = dict.dashboard;
  const authNotice = messageFromQuery(query.notice);
  const businessNotice = messageFromBusinessQuery(query.notice);
  const user = await getAuthenticatedUser();

  // Started together with the staff check below. Each one is read once per request.
  const accountLoading = user
    ? Promise.all([
        getOwnProfile(),
        listMyBusinesses(),
        businessPlanUsage(user.id).catch(() => null),
        listMyStaffAssignments(),
      ])
    : null;
  accountLoading?.catch(() => {});

  const [staffHome, account] = await Promise.all([
    user ? resolveStaffLandingPath(locale) : Promise.resolve(null),
    accountLoading ?? Promise.resolve([null, [], null, []] as const),
  ]);
  if (staffHome) {
    redirect(staffHome);
  }

  const [profile, memberships, usage, staffAssignments] = account;
  const staffRoleByBusiness = new Map(
    staffAssignments.map((assignment) => [assignment.businessId, assignment.teamRoleName]),
  );
  const displayName = profile?.full_name || profile?.email || user?.email || "";
  const cardStats = await loadBusinessCardStats(memberships.map((business) => business.id));
  const canAdd = usage?.canAdd ?? true;
  const roleLabel = {
    owner: home.roleOwner,
    manager: home.roleManager,
    editor: home.roleEditor,
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">{displayName ? home.welcome.replace("{name}", displayName) : home.title}</h1>
      <p className="mt-2 text-sm text-muted">{home.homeDescription}</p>
      {authNotice === "password_updated" ? (
        <div className="mt-6">
          <Notice tone="success">{dict.messages.password_updated}</Notice>
        </div>
      ) : null}
      {businessNotice === "deleted" ? (
        <div className="mt-6">
          <Notice tone="success">{copy.messages.deleted}</Notice>
        </div>
      ) : null}
      <section className="mt-6 rounded-3xl border border-dashed border-brand/30 bg-brand/5 p-4 dark:border-brand/30 dark:bg-brand/10 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/15">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <h2 className="text-base font-semibold">{home.addNewTitle}</h2>
              <p className="mt-1 text-sm text-muted">{home.addNewDescription}</p>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {usage ? <PlanUsage used={usage.used} limit={usage.limit} label={home.planUsageLabel} value={home.planUsage} /> : null}
            {canAdd ? (
              <Link href={`/${locale}/dashboard/businesses/new`} className={statusActionClassName}>
                <Plus className="me-2 size-4" aria-hidden="true" />
                {home.addNewButton}
              </Link>
            ) : (
              <p className="text-sm text-muted">{copy.messages.plan_limit}</p>
            )}
          </div>
        </div>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Feature icon={<Building2 className="size-4" />} title={home.addFeatures.locationsTitle} body={home.addFeatures.locationsBody} tone="bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300" />
          <Feature icon={<Timer className="size-4" />} title={home.addFeatures.setupTitle} body={home.addFeatures.setupBody} tone="bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300" />
          <Feature icon={<BarChart3 className="size-4" />} title={home.addFeatures.controlTitle} body={home.addFeatures.controlBody} tone="bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300" />
          <Feature icon={<Link2 className="size-4" />} title={home.addFeatures.dashboardTitle} body={home.addFeatures.dashboardBody} tone="bg-pink-100 text-pink-600 dark:bg-pink-950/40 dark:text-pink-300" />
        </ul>
      </section>
      {memberships.length === 0 ? (
        <section className="mt-8 max-w-xl rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6">
          <h2 className="text-xl font-semibold">{copy.onboardingTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{copy.onboardingDescription}</p>
          <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm leading-6">
            {copy.onboarding.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {memberships.map((business) => {
            const logo = businessMediaUrl(business.logoPath);
            const dashboardHref = `/${locale}/dashboard/businesses/${business.id}`;
            const settingsHref = `${dashboardHref}/settings`;
            const stats = cardStats.get(business.id) ?? { users: null, scans: null, categories: null, products: null };
            return (
              <article key={business.id} className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 max-w-full items-center gap-3">
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logo} alt="" className="size-14 shrink-0 rounded-2xl object-cover" />
                    ) : (
                      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                        <Store className="size-6" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold">{business.name}</h2>
                      <p className="mt-0.5 break-words text-sm text-muted">
                        {copy.types[business.businessType]} ·{" "}
                        {staffRoleByBusiness.get(business.id) ?? roleLabel[business.role]} · {business.slug}
                      </p>
                      {business.suspendedAt ? (
                        <p className="mt-1 text-xs font-semibold text-rose-600">{home.suspendedBadge}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex max-w-full items-center gap-2">
                    <Link href={dashboardHref} className={statusActionClassName}>
                      {home.openDashboard}
                    </Link>
                    <DismissibleDetails className="relative">
                      <summary aria-label={home.moreActions} className="inline-flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-line hover:bg-surface-muted [&::-webkit-details-marker]:hidden">
                        <MoreHorizontal className="size-4" aria-hidden="true" />
                      </summary>
                      <div className="absolute end-0 z-10 mt-2 w-48 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-1 text-sm shadow-[var(--shadow-card)]">
                        <Link href={`/${locale}/menu/${business.slug}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-surface-muted">
                          {home.openPublicMenu}
                          <ExternalLink className="ms-auto size-3.5 shrink-0 text-muted" aria-hidden="true" />
                        </Link>
                        {canEditBusiness(business.role) ? <Link href={settingsHref} className="block rounded-lg px-3 py-2 hover:bg-surface-muted">{copy.settingsLink}</Link> : null}
                      </div>
                    </DismissibleDetails>
                  </div>
                </div>
                <div className="mt-4">
                  <BusinessStats
                    locale={locale}
                    users={stats.users}
                    scans={stats.scans}
                    categories={stats.categories}
                    products={stats.products}
                    usersLabel={home.statUsers}
                    scansLabel={home.statScans}
                    categoriesLabel={home.categories}
                    productsLabel={home.statProducts}
                    usersHint={home.statUsersHint}
                    scansHint={home.statScansHint}
                    categoriesHint={home.statCategoriesHint}
                    productsHint={home.statProductsHint}
                    unavailableLabel={home.statUnavailable}
                  />
                </div>
                <div className="mt-4">
                  <SetupProgress
                    copy={copy}
                    business={business}
                    hint={home.setupHint}
                    completedLabel={home.completed}
                    allDoneLabel={home.allSteps}
                    remainingLabel={home.stepsLeft}
                    settingsHref={canEditBusiness(business.role) ? settingsHref : undefined}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

function PlanUsage({ used, limit, label, value }: { used: number; limit: number; label: string; value: string }) {
  const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const text = value.replace("{used}", String(used)).replace("{limit}", String(limit));
  return (
    <div className="min-w-36">
      <p className="flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium text-muted">{label}</span>
        <span className="font-semibold">{text}</span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand/15 dark:bg-brand/20" aria-hidden="true">
        <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function Feature({ icon, title, body, tone }: { icon: ReactNode; title: string; body: string; tone: string }) {
  return (
    <li className="flex items-start gap-3 border-line sm:border-s sm:ps-4 sm:first:border-s-0 sm:first:ps-0">
      <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <span className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-muted">{body}</p>
      </span>
    </li>
  );
}

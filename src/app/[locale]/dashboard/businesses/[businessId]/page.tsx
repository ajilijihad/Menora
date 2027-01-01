import type { Metadata } from "next";
import {
  BarChart3,
  Bookmark,
  Box,
  CalendarCheck,
  ShoppingBag,
  Star,
  Ticket,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { AnalyticsCard } from "@/components/dashboard/analytics-card";
import { PlanCard } from "@/components/dashboard/plan-card";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RestaurantHero } from "@/components/dashboard/restaurant-hero";
import { SetupCard } from "@/components/dashboard/setup-card";
import { SuspendedBusinessDialog } from "@/components/dashboard/suspended-business-dialog";
import { LoadingState } from "@/components/states/loading-state";
import { StaffWelcome } from "@/components/team/staff-welcome";
import { canEditBusiness, canEditMenu } from "@/lib/businesses/access";
import { businessMediaUrl } from "@/lib/businesses/media-url";
import { hoursAreSet } from "@/lib/businesses/progress";
import { messageFromBusinessQuery } from "@/lib/businesses/schema";
import { parseQuickActionIds, quickActionsCookieName } from "@/lib/dashboard/quick-action-catalog";
import { daysRemaining, overviewChecklist, overviewPercent, viewTrend } from "@/lib/dashboard/overview";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { formatMoney } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { canonicalMenuUrl } from "@/lib/menus/public-url";
import { loadAnalyticsSummary, type AnalyticsResult } from "@/modules/analytics/queries";
import { getAuthenticatedUser } from "@/modules/auth";
import { planNavFeatures } from "@/lib/billing/plan-features";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { loadBusinessBilling } from "@/modules/billing/queries";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { loadPlatformOverviewStats, type PlatformOverviewStats } from "@/modules/dashboard/overview-stats";
import { businessCurrency } from "@/modules/menus/queries";
import { throwQueryError } from "@/lib/supabase/query-error";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  canAccessFeature,
  getBusinessFeatureAccess,
  isStaffOnlyAccount,
  resolveStaffLandingPath,
  viewableFeatures,
} from "@/modules/team/queries";

type BusinessPageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const themeColumns =
  "menu_theme, primary_color, accent_color, background_color, text_color, font_choice, type_scale, card_layout, image_ratio, radius_px, spacing_step, nav_style, featured_style";

export async function generateMetadata({ params }: BusinessPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  return { title: getDictionary(locale).nav.dashboard, robots: { index: false, follow: false } };
}

export default function BusinessPage({ params, searchParams }: BusinessPageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState fill />
      }
    >
      <BusinessContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function countLabel(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, { numberingSystem: "latn" }).format(value);
}

async function BusinessContent({
  params,
  searchParams,
}: {
  params: BusinessPageProps["params"];
  searchParams: BusinessPageProps["searchParams"];
}) {
  const [{ locale, businessId }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) {
    notFound();
  }

  const countsLoading = preload(businessId, async (id) => {
    const client = await createServerSupabaseClient();
    return Promise.all([
      client.from("menu_categories").select("id", { count: "exact", head: true }).eq("business_id", id),
      client.from("menu_products").select("id", { count: "exact", head: true }).eq("business_id", id),
      client.from("menu_products").select("id", { count: "exact", head: true }).eq("business_id", id).eq("is_published", true),
      client.from("business_theme_settings").select(themeColumns).eq("business_id", id).maybeSingle(),
      businessCurrency(id),
    ]);
  });
  const business = await getMyBusiness(businessId);
  if (!business) {
    notFound();
  }
  if (business.suspendedAt) {
    const copy = getDictionary(locale).dashboard;
    const staffHome = (await isStaffOnlyAccount()) ? await resolveStaffLandingPath(locale) : null;
    return (
      <SuspendedBusinessDialog
        title={copy.suspendedTitle}
        body={copy.suspendedBody}
        closeLabel={copy.suspendedClose}
        homeHref={staffHome ?? `/${locale}/dashboard`}
      />
    );
  }
  const dict = getDictionary(locale);
  const noticeCode = Array.isArray(query.notice) ? query.notice[0] : query.notice;
  const [access, entitlement] = await Promise.all([
    getBusinessFeatureAccess(business.id),
    loadBusinessEntitlement(business.id),
  ]);
  const planFeatures = new Set(planNavFeatures(entitlement));
  // Not awaited here: the page shows first and these cards fill in when ready.
  const analyticsPromise = planFeatures.has("analytics")
    ? preload(businessId, (id) => loadAnalyticsSummary(id, undefined, undefined)).catch(() => null)
    : Promise.resolve(null);
  if (access?.isStaffRole && !canAccessFeature(access, "dashboard", "view")) {
    const features = [...viewableFeatures(access)];
    return (
      <StaffWelcome
        locale={locale}
        businessId={business.id}
        businessName={business.name}
        copy={dict.team}
        features={features}
        denied={noticeCode === "no_access"}
      />
    );
  }

  const copy = dict.dashboard;
  const notice = messageFromBusinessQuery(query.notice);
  const publishedNotice = noticeCode === "published";
  const user = await getAuthenticatedUser();
  const overviewPromise = loadPlatformOverviewStats(business.id, business.timeZone, access).catch(() => null);
  const billingPromise =
    user && canEditBusiness(business.role)
      ? loadBusinessBilling(business.id, user.id).catch(() => null)
      : Promise.resolve(null);
  const [categories, products, publishedProducts, theme, currency] = await countsLoading;

  const failure = [categories, products, publishedProducts, theme].find((result) => result.error);
  if (failure?.error) {
    throwQueryError(failure.error);
  }

  const steps = overviewChecklist({
    hasInfo: Boolean(business.description || business.phone || business.address || hoursAreSet(business.openingHours)),
    categoryCount: categories.count ?? 0,
    productCount: products.count ?? 0,
    designSaved: Boolean(theme.data),
    published: business.isPublished,
  });

  let publicUrl = `/menu/${business.slug}`;
  try {
    publicUrl = canonicalMenuUrl(business.slug, getPublicEnv().NEXT_PUBLIC_APP_URL, process.env.NODE_ENV ?? "development") ?? publicUrl;
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }

  const base = `/${locale}/dashboard/businesses/${business.id}`;
  const canEdit = canEditMenu(business.role);
  const selectedQuickActions = parseQuickActionIds((await cookies()).get(quickActionsCookieName(business.id))?.value);

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_240px]">
      <div className="grid min-w-0 grid-cols-1 gap-4">
        {notice === "created" ? <Notice tone="success">{dict.business.messages.created}</Notice> : null}
        {publishedNotice ? <Notice tone="success">{copy.publishedNotice}</Notice> : null}
        {!canEditBusiness(business.role) ? <p className="text-sm text-muted">{dict.business.readOnly}</p> : null}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(240px,0.72fr)_minmax(0,1.7fr)]">
          <SetupCard
            copy={copy}
            percent={overviewPercent(steps)}
            steps={steps}
            publish={canEditBusiness(business.role) && !business.isPublished ? { locale, businessId: business.id } : null}
          />
          <RestaurantHero
            copy={copy}
            name={business.name}
            description={business.description || dict.business.emptyDescription}
            menuPathLabel={`menu/${business.slug}`}
            publicUrl={publicUrl}
            coverUrl={businessMediaUrl(business.coverPath) ?? "/dashboard/cover-fallback.jpg"}
            published={business.isPublished && business.status === "active"}
            previewHref={`/menu/${business.slug}`}
            qrHref={`${base}/menu/qr`}
            qrLocked={!planFeatures.has("qr")}
            coverHref={canEditBusiness(business.role) ? `${base}/settings` : null}
          />
        </div>
        <Suspense fallback={<CardsLoading label={dict.states.loading} />}>
          <OverviewKpis
            locale={locale}
            copy={copy}
            currency={currency}
            overviewPromise={overviewPromise}
            analyticsPromise={analyticsPromise}
            showAnalytics={planFeatures.has("analytics")}
          />
        </Suspense>
        <Suspense fallback={<CardsLoading compact label={dict.states.loading} />}>
          <OverviewCounts
            locale={locale}
            copy={copy}
            publishedProducts={publishedProducts.count ?? 0}
            categories={categories.count ?? 0}
            overviewPromise={overviewPromise}
          />
        </Suspense>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <Suspense fallback={<CardPulse className="h-24 rounded-3xl" />}>
          <BillingPlanCard
            copy={copy}
            billingPromise={billingPromise}
            href={business.role === "owner" ? `/${locale}/dashboard/billing` : null}
          />
        </Suspense>
        <QuickActions
          copy={copy}
          locale={locale}
          businessId={business.id}
          base={base}
          selectedIds={selectedQuickActions}
          features={[...viewableFeatures(access)]}
          planFeatures={[...planFeatures]}
          canAddProduct={canEdit && canAccessFeature(access, "menu", "create")}
        />
      </div>
    </div>
  );
}

type DashboardCopy = ReturnType<typeof getDictionary>["dashboard"];
type OverviewPromise = Promise<PlatformOverviewStats | null>;
type AnalyticsPromise = Promise<AnalyticsResult | null>;

function CardPulse({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse border border-line bg-surface-muted ${className}`} />;
}

function CardsLoading({ label, compact = false }: { label: string; compact?: boolean }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={
        compact
          ? "grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3"
          : "grid grid-cols-2 gap-3 xl:grid-cols-4"
      }
    >
      {Array.from({ length: 4 }, (_, index) => (
        <CardPulse key={index} className={`rounded-2xl ${compact ? "h-16" : "h-28"}`} />
      ))}
    </div>
  );
}

async function OverviewKpis({
  locale,
  copy,
  currency,
  overviewPromise,
  analyticsPromise,
  showAnalytics,
}: {
  locale: Locale;
  copy: DashboardCopy;
  currency: string;
  overviewPromise: OverviewPromise;
  analyticsPromise: AnalyticsPromise;
  showAnalytics: boolean;
}) {
  const overview = await overviewPromise;
  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-3 xl:grid-cols-4">
      {overview?.revenueTodayCents != null ? (
        <AnalyticsCard
          size="hero"
          className="col-span-2"
          label={copy.kpiRevenueToday}
          value={formatMoney(overview.revenueTodayCents, currency, locale)}
          icon={<Wallet className="size-5" />}
          tone="#10B981"
        />
      ) : null}
      {overview?.ordersToday != null ? (
        <AnalyticsCard
          label={copy.kpiOrdersToday}
          value={countLabel(overview.ordersToday, locale)}
          icon={<ShoppingBag className="size-4" />}
          tone="#FF5A24"
        />
      ) : null}
      {overview?.activeOrders != null ? (
        <AnalyticsCard
          label={copy.kpiActiveOrders}
          value={countLabel(overview.activeOrders, locale)}
          icon={<ShoppingBag className="size-4" />}
          tone="#F59E0B"
        />
      ) : null}
      {showAnalytics ? (
        <Suspense
          fallback={
            <AnalyticsCard
              size="hero"
              className="col-span-2"
              label={copy.views}
              value="—"
              detail={copy.viewsUnavailable}
              icon={<BarChart3 className="size-5" />}
              tone="#3B82F6"
            />
          }
        >
          <ViewsAnalyticsCard locale={locale} copy={copy} analyticsPromise={analyticsPromise} />
        </Suspense>
      ) : null}
      {overview?.reservationsToday != null ? (
        <AnalyticsCard
          label={copy.kpiReservationsToday}
          value={countLabel(overview.reservationsToday, locale)}
          icon={<CalendarCheck className="size-4" />}
          tone="#3B82F6"
        />
      ) : null}
      {overview?.reviewCount != null ? (
        <AnalyticsCard
          label={copy.kpiRating}
          value={overview.averageRating === null ? "—" : `${overview.averageRating.toFixed(1)} / 5`}
          detail={
            overview.averageRating === null
              ? copy.kpiNoRatings
              : copy.kpiReviewsCount.replace("{count}", countLabel(overview.reviewCount, locale))
          }
          icon={<Star className="size-4" />}
          tone="#EAB308"
        />
      ) : null}
    </div>
  );
}

async function OverviewCounts({
  locale,
  copy,
  publishedProducts,
  categories,
  overviewPromise,
}: {
  locale: Locale;
  copy: DashboardCopy;
  publishedProducts: number;
  categories: number;
  overviewPromise: OverviewPromise;
}) {
  const overview = await overviewPromise;
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3">
      {overview?.customers != null ? (
        <AnalyticsCard
          size="compact"
          label={copy.kpiCustomers}
          value={countLabel(overview.customers, locale)}
          icon={<Users className="size-4" />}
          tone="#06B6D4"
        />
      ) : null}
      <AnalyticsCard
        size="compact"
        label={copy.publishedProducts}
        value={countLabel(publishedProducts, locale)}
        icon={<Box className="size-4" />}
        tone="#10B981"
      />
      <AnalyticsCard
        size="compact"
        label={copy.categories}
        value={countLabel(categories, locale)}
        icon={<Bookmark className="size-4" />}
        tone="#8B5CF6"
      />
      {overview?.employees != null ? (
        <AnalyticsCard
          size="compact"
          label={copy.kpiEmployees}
          value={countLabel(overview.employees, locale)}
          icon={<UserCog className="size-4" />}
          tone="#64748B"
        />
      ) : null}
      {overview?.activeCoupons != null ? (
        <AnalyticsCard
          size="compact"
          label={copy.kpiActiveCoupons}
          value={countLabel(overview.activeCoupons, locale)}
          icon={<Ticket className="size-4" />}
          tone="#EC4899"
        />
      ) : null}
    </div>
  );
}

async function BillingPlanCard({
  copy,
  billingPromise,
  href,
}: {
  copy: DashboardCopy;
  billingPromise: Promise<Awaited<ReturnType<typeof loadBusinessBilling>> | null>;
  href: string | null;
}) {
  const billing = await billingPromise;
  const status = billing?.subscription?.status;
  const days =
    status === "active" || status === "past_due"
      ? daysRemaining(billing?.subscription?.currentPeriodEnd ?? null, new Date())
      : null;
  return <PlanCard copy={copy} name={billing?.entitlement.name ?? null} days={days} href={href} />;
}

async function ViewsAnalyticsCard({
  locale,
  copy,
  analyticsPromise,
}: {
  locale: Locale;
  copy: DashboardCopy;
  analyticsPromise: AnalyticsPromise;
}) {
  const analytics = await analyticsPromise;
  const trend = analytics?.ok ? viewTrend(analytics.summary.days) : null;
  const menuViews = analytics?.ok ? analytics.summary.menuViews : null;

  return (
    <AnalyticsCard
      size="hero"
      className="col-span-2"
      label={copy.views}
      value={menuViews === null ? "—" : countLabel(menuViews, locale)}
      detail={menuViews === null ? copy.viewsUnavailable : undefined}
      icon={<BarChart3 className="size-5" />}
      tone="#3B82F6"
      chart={analytics?.ok ? analytics.summary.days.map((day) => day.menu) : undefined}
      trend={trend === null ? null : `${trend > 0 ? "+" : ""}${trend}%`}
    />
  );
}

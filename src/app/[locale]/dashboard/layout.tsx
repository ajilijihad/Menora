import { notFound, redirect } from "next/navigation";
import { cache, Suspense, type ReactNode } from "react";

import { BrandStyle } from "@/components/business/brand-style";
import { PlanUpgradeDialog } from "@/components/billing/plan-upgrade-dialog";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import { SuspendedBusinessDialog } from "@/components/dashboard/suspended-business-dialog";
import { DynamicMarker } from "@/components/navigation/dynamic-marker";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { LoadingState } from "@/components/states/loading-state";
import { planNavFeatures } from "@/lib/billing/plan-features";
import { canEditBusiness } from "@/lib/businesses/access";
import { defaultBrandColor } from "@/lib/businesses/brand-color";
import { businessIdFromPath } from "@/lib/businesses/ids";
import { profileAvatarUrl } from "@/lib/auth/avatar-url";
import { businessMediaUrl } from "@/lib/businesses/media-url";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { homepageImageUrl } from "@/lib/homepage/media";
import { localizedText } from "@/lib/homepage/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { requestPathname } from "@/middleware-path";
import { getAuthenticatedUser, getOwnProfile, readOwnDashboardAppearance } from "@/modules/auth";
import { loadHomepage } from "@/modules/homepage/queries";
import { loadBusinessEntitlements } from "@/modules/billing/plan-guard";
import { getMyBusiness, listMyBusinesses } from "@/modules/businesses/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getBusinessFeatureAccess,
  isStaffOnlyAccount,
  listMyStaffAssignments,
  resolveStaffLandingPath,
  viewableFeatures,
} from "@/modules/team/queries";

export default function DashboardLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <DashboardFrame
      menuLabel="Menu"
      sidebar={
        <Suspense fallback={<div className="h-dvh bg-surface" />}>
          <DashboardSidebarSlot params={params} />
        </Suspense>
      }
      topbar={
        <Suspense fallback={<div className="h-10" />}>
          <DashboardTopbarSlot params={params} />
        </Suspense>
      }
    >
      <Suspense fallback={<LoadingState fill />}>
        <SuspendedBusinessSlot params={params}>{children}</SuspendedBusinessSlot>
      </Suspense>
      <Suspense fallback={null}>
        <AccountBrandSlot />
      </Suspense>
      <Suspense fallback={null}>
        <PlanUpgradeSlot params={params} />
      </Suspense>
      <DynamicMarker />
    </DashboardFrame>
  );
}

const readPlatformAdminFlag = cache(async function readPlatformAdminFlag(): Promise<boolean> {
  try {
    const supabase = await createServerSupabaseClient();
    const appointed = await supabase.rpc("is_platform_admin");
    return appointed.data === true;
  } catch {
    return false;
  }
});

const loadDashboardChrome = cache(async function loadDashboardChrome(locale: Locale) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/dashboard`)}`);
  }

  const dict = getDictionary(locale);
  const [businesses, profile, staffOnly, staffAssignments, homepage, accountAppearance, appointedAdmin] = await Promise.all([
    listMyBusinesses(),
    getOwnProfile(),
    isStaffOnlyAccount(),
    listMyStaffAssignments(),
    loadHomepage(),
    readOwnDashboardAppearance(),
    readPlatformAdminFlag(),
  ]);
  const brand = localizedText(homepage.content.site.name, locale).trim() || dict.brand;
  let logoUrl: string | null = null;
  try {
    logoUrl = homepageImageUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, homepage.content.site.logoPath);
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }
  if (profile?.account_kind === "customer") {
    redirect(`/${locale}/account`);
  }
  const displayName = profile?.full_name || user.email || dict.brand;
  const isAdmin = profile?.is_platform_admin === true || appointedAdmin;

  const assignedIds = new Set(staffAssignments.map((assignment) => assignment.businessId));
  const scopedBusinesses = staffOnly
    ? businesses.filter((business) => assignedIds.has(business.id))
    : businesses;

  const entitlements = await loadBusinessEntitlements(scopedBusinesses.map((business) => business.id));
  const businessesWithAccess = await Promise.all(
    scopedBusinesses.map(async (business) => {
      const canManage = canEditBusiness(business.role);
      const access = canManage ? null : await getBusinessFeatureAccess(business.id);
      const entitlement = entitlements.get(business.id);
      let viewFeatures: import("@/lib/team/features").TeamFeature[] | null = null;
      if (!canManage && access?.isStaffRole) {
        viewFeatures = [...viewableFeatures(access)];
      }
      return {
        id: business.id,
        name: business.name,
        slug: business.slug,
        logoUrl: businessMediaUrl(business.logoPath),
        canManage,
        role: business.role,
        viewFeatures,
        planFeatures: entitlement ? planNavFeatures(entitlement) : [],
        suspended: Boolean(business.suspendedAt),
      };
    }),
  );

  return {
    dict,
    brand,
    logoUrl,
    displayName,
    accountId: user.id,
    accountColor: accountAppearance.color ?? homepage.content.site.brandColor ?? defaultBrandColor,
    accountDefaultColor: homepage.content.site.brandColor || defaultBrandColor,
    accountBackground: accountAppearance.background,
    accountFont: accountAppearance.font,
    accountFontSize: accountAppearance.fontSize,
    avatarUrl: profileAvatarUrl(profile?.avatar_path ?? null),
    isAdmin,
    businesses: businessesWithAccess,
  };
});

async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  return locale;
}

async function dashboardChromePathname(locale: Locale): Promise<string> {
  const pathname = await requestPathname();
  if (pathname?.startsWith(`/${locale}/dashboard`)) {
    return pathname;
  }
  return `/${locale}/dashboard`;
}

async function AccountBrandSlot() {
  const user = await getAuthenticatedUser();
  const [accountAppearance, homepage] = await Promise.all([readOwnDashboardAppearance(), loadHomepage()]);
  const platformColor = homepage.content.site.brandColor || defaultBrandColor;
  return (
    <BrandStyle
      accountId={user?.id}
      color={accountAppearance.color ?? platformColor}
      background={accountAppearance.background}
      font={accountAppearance.font}
      fontSize={accountAppearance.fontSize}
      fallback={platformColor}
    />
  );
}

async function PlanUpgradeSlot({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const copy = getDictionary(locale).dashboard;
  return (
    <PlanUpgradeDialog
      locale={locale}
      title={copy.planNotice}
      body={copy.planUpgradeBody}
      stay={copy.planUpgradeStay}
      changePlan={copy.planUpgradeChange}
    />
  );
}

async function SuspendedBusinessSlot({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  const pathname = await dashboardChromePathname(locale);
  const businessId = businessIdFromPath(pathname);
  if (!businessId) {
    return children;
  }

  const business = await getMyBusiness(businessId);
  if (!business?.suspendedAt) {
    return children;
  }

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

async function DashboardSidebarSlot({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const [chrome, pathname] = await Promise.all([loadDashboardChrome(locale), dashboardChromePathname(locale)]);
  return (
    <DashboardSidebar
      locale={locale}
      copy={chrome.dict.dashboard}
      brand={chrome.brand}
      logoUrl={chrome.logoUrl}
      pathname={pathname}
      businesses={chrome.businesses}
    />
  );
}

async function DashboardTopbarSlot({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const [chrome, pathname] = await Promise.all([loadDashboardChrome(locale), dashboardChromePathname(locale)]);
  const dict = chrome.dict;
  return (
    <DashboardTopbar
      locale={locale}
      copy={dict.dashboard}
      notificationsCopy={dict.notifications}
      profileLabel={dict.nav.profile}
      adminLabel={dict.nav.admin}
      logoutLabel={dict.nav.logout}
      languageLabel={dict.language.switchTo}
      displayName={chrome.displayName}
      accountId={chrome.accountId}
      accountColor={chrome.accountColor}
      accountDefaultColor={chrome.accountDefaultColor}
      accountBackground={chrome.accountBackground}
      accountFont={chrome.accountFont}
      accountFontSize={chrome.accountFontSize}
      avatarUrl={chrome.avatarUrl}
      isAdmin={chrome.isAdmin}
      businesses={chrome.businesses}
      selectorLabel={dict.business.selectorLabel}
      pathname={pathname}
    />
  );
}

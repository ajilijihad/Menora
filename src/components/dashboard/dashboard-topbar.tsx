"use client";

import { useSearchParams } from "next/navigation";

import { LocaleSwitchLink } from "@/components/navigation/locale-switch-link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { businessIdFromPath } from "@/lib/businesses/ids";
import type { DashboardFont, DashboardFontSize } from "@/lib/dashboard/appearance";
import type { DashboardCopy } from "@/lib/i18n/dashboard-copy";
import type { NotificationsCopy } from "@/lib/i18n/notifications-copy";
import type { Locale } from "@/lib/i18n/locales";

import { AccountColorEditor } from "./account-color-editor";
import { AccountMenu } from "./account-menu";
import { BusinessSwitcher } from "./business-switcher";
import type { SidebarBusiness } from "./dashboard-sidebar";
import { DashboardSearch } from "./dashboard-search";
import { NotificationsMenu } from "./notifications-menu";
import { useSyncedPathname } from "./use-synced-pathname";

type DashboardTopbarProps = {
  locale: Locale;
  copy: DashboardCopy;
  notificationsCopy: NotificationsCopy;
  profileLabel: string;
  adminLabel: string;
  logoutLabel: string;
  languageLabel: string;
  displayName: string;
  accountId: string;
  accountColor: string;
  accountDefaultColor: string;
  accountBackground: string | null;
  accountFont: DashboardFont;
  accountFontSize: DashboardFontSize;
  avatarUrl: string | null;
  isAdmin: boolean;
  businesses: SidebarBusiness[];
  selectorLabel: string;
  pathname: string;
};

export function DashboardTopbar({
  locale,
  copy,
  notificationsCopy,
  profileLabel,
  adminLabel,
  logoutLabel,
  languageLabel,
  displayName,
  accountId,
  accountColor,
  accountDefaultColor,
  accountBackground,
  accountFont,
  accountFontSize,
  avatarUrl,
  isAdmin,
  businesses,
  selectorLabel,
  pathname: serverPathname,
}: DashboardTopbarProps) {
  const pathname = useSyncedPathname(serverPathname);
  const search = useSearchParams();
  const currentId = businessIdFromPath(pathname);
  const current = businesses.find((business) => business.id.toLowerCase() === currentId) ?? null;
  const targetLocale = locale === "en" ? "ar" : "en";
  const query = search.toString();
  const languageHref = `${pathname.replace(/^\/(en|ar)/, `/${targetLocale}`)}${query ? `?${query}` : ""}`;
  const accountName = current?.name ?? displayName;
  const accountRole = current
    ? current.role === "owner"
      ? copy.accountOwner
      : current.role === "manager"
        ? copy.roleManager
        : copy.roleEditor
    : profileLabel;
  return (
    <div className="flex flex-nowrap items-center gap-2 md:flex-wrap md:gap-3">
      {/* Below md the theme, language and business controls live inside the account menu. */}
      <div className="hidden shrink-0 md:block">
        <ThemeToggle label={copy.theme} />
      </div>
      {current ? (
        <DashboardSearch
          locale={locale}
          businessId={current.id}
          copy={copy}
          canManage={current.canManage}
          viewFeatures={current.viewFeatures}
          planFeatures={current.planFeatures}
          includeBilling={businesses.some((business) => business.role === "owner")}
        />
      ) : (
        <p className="min-w-0 flex-1 truncate text-sm text-muted">{copy.searchNeedsBusiness}</p>
      )}
      <AccountColorEditor
        locale={locale}
        copy={copy}
        accountId={accountId}
        color={accountColor}
        defaultColor={accountDefaultColor}
        background={accountBackground}
        font={accountFont}
        fontSize={accountFontSize}
      />
      {current ? (
        <NotificationsMenu
          locale={locale}
          businessId={current.id}
          copy={notificationsCopy}
          emptyLabel={copy.noNotifications}
        />
      ) : null}
      <LocaleSwitchLink
        href={languageHref}
        className="hidden rounded-full border border-line bg-surface px-3 py-2 text-xs font-medium text-muted md:inline-flex"
      >
        {languageLabel}
      </LocaleSwitchLink>
      {businesses.length > 1 ? (
        <div className="hidden min-w-0 md:block">
          <BusinessSwitcher locale={locale} label={selectorLabel} currentId={currentId} businesses={businesses} />
        </div>
      ) : null}
      <AccountMenu
        label={copy.accountMenu}
        name={accountName}
        role={accountRole}
        initial={accountName.slice(0, 1).toUpperCase()}
        logoUrl={current?.logoUrl ?? avatarUrl}
        profileHref={`/${locale}/dashboard/profile`}
        profileLabel={profileLabel}
        adminHref={isAdmin ? `/${locale}/admin` : null}
        adminLabel={adminLabel}
        logoutLabel={logoutLabel}
        locale={locale}
        mobileExtras={
          <>
            <LocaleSwitchLink
              href={languageHref}
              className="flex min-h-10 w-full items-center rounded-xl px-3 py-2 text-start text-sm hover:bg-surface-muted"
            >
              {languageLabel}
            </LocaleSwitchLink>
            <div className="flex min-h-10 items-center justify-between gap-3 px-3">
              <span className="min-w-0 truncate text-sm">{copy.theme}</span>
              <ThemeToggle label={copy.theme} />
            </div>
            {businesses.length > 1 ? (
              <div className="px-2 pb-1">
                <p className="px-1 pb-1 text-xs text-muted">{selectorLabel}</p>
                <BusinessSwitcher
                  locale={locale}
                  label={selectorLabel}
                  currentId={currentId}
                  businesses={businesses}
                  className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-foreground"
                />
              </div>
            ) : null}
          </>
        }
      />
    </div>
  );
}

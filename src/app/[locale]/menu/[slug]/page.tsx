import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { Suspense } from "react";

import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { MenuBeacon } from "@/components/public-menu/menu-beacon";
import { MenuView } from "@/components/public-menu/menu-view";
import { StatusPanel } from "@/components/states/status-panel";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, localeNativeName, locales, LOCALE_COOKIE, menuLanguageChoice, publicMenuLanguages } from "@/lib/i18n/locales";
import { isPublicSlug } from "@/lib/businesses/slug";
import { localizedPublicMenu } from "@/lib/menus/public-menu";
import { menuJsonLd } from "@/lib/menus/structured-data";
import { absoluteMenuUrl, publishedMenuMetadata } from "@/lib/seo/public-metadata";
import { isCustomerAccount } from "@/lib/auth/account-kind";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";
import { normalizeCouponCode } from "@/lib/orders/coupons";
import { buildReorderCartLines } from "@/lib/orders/reorder-cart";
import {
  getOwnedOrderForReorder,
  listActiveCustomerOrdersForBusiness,
  listCustomerAddresses,
} from "@/modules/orders/queries";
import { getPublishedMenu, resolvePublishedSlug } from "@/modules/menus/public-query";
import {
  listPublishedReservationFloorElements,
  listPublishedReservationTables,
} from "@/modules/reservations/queries";

type MenuPageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ intent?: string | string[]; reorder?: string | string[]; coupon?: string | string[] }>;
};

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: MenuPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    return { robots: { index: false, follow: false } };
  }

  if (!isPublicSlug(slug)) {
    return {
      title: { absolute: getDictionary(locale).publicMenu.notFoundTitle },
      robots: { index: false, follow: false },
    };
  }

  const result = await getPublishedMenu(slug);
  const copy = getDictionary(locale).publicMenu;
  if (result.status !== "ready") {
    return {
      title: { absolute: result.status === "unconfigured" ? copy.unavailableTitle : copy.notFoundTitle },
      robots: { index: false, follow: false },
    };
  }

  const localized = localizedPublicMenu(result.menu, locale);
  const description = (localized.description ?? localized.name).slice(0, 180);
  const app = publicApp();
  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(result.menu.businessId);
  return {
    ...publishedMenuMetadata({
      name: localized.name,
      description,
      slug: result.menu.slug,
      locale,
      imageUrl: result.menu.coverUrl ?? result.menu.logoUrl,
      appUrl: app.url,
      nodeEnv: app.nodeEnv,
      enabledLanguages: publicMenuLanguages(
        result.menu.enabledLanguages,
        result.menu.defaultLanguage,
        plan.featureBilingual,
      ),
    }),
    manifest: `/${locale}/menu/${result.menu.slug}/manifest.webmanifest`,
    appleWebApp: {
      capable: true,
      title: localized.name,
      statusBarStyle: "default",
    },
    other: {
      "apple-mobile-web-app-capable": "yes",
    },
    icons: {
      apple: `/api/menu-app-icon?slug=${result.menu.slug}&size=192`,
    },
  };
}

function firstSearchValue(value: string | string[] | undefined): string | null {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === "string" && value[0].length > 0) {
    return value[0];
  }
  return null;
}

function menuQuerySuffix(
  query: { intent?: string | string[]; reorder?: string | string[]; coupon?: string | string[] },
  extra?: Record<string, string>,
): string {
  const params = new URLSearchParams(extra);
  const intent = firstSearchValue(query.intent);
  const reorder = firstSearchValue(query.reorder);
  const coupon = firstSearchValue(query.coupon);
  if (intent) {
    params.set("intent", intent);
  }
  if (reorder) {
    params.set("reorder", reorder);
  }
  if (coupon) {
    params.set("coupon", coupon);
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

export default function PublicMenuPage({ params, searchParams }: MenuPageProps) {
  return (
    <Suspense
      fallback={
        <div data-public-menu aria-busy="true">
          <style>{`body > header { display: none !important; }`}</style>
          <CustomerLoadingFallback />
        </div>
      }
    >
      <PublicMenuContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function PublicMenuContent({ params, searchParams }: MenuPageProps) {
  const { locale, slug } = await params;
  const query = await searchParams;
  const reorderOrderId = firstSearchValue(query.reorder);
  const couponCode = normalizeCouponCode(firstSearchValue(query.coupon));
  if (!isLocale(locale) || !isPublicSlug(slug)) {
    notFound();
  }

  const canonical = await resolvePublishedSlug(slug);
  if (canonical.status === "missing") {
    notFound();
  }
  if (canonical.status === "ready" && canonical.slug !== slug) {
    permanentRedirect(`/menu/${canonical.slug}${menuQuerySuffix(query)}`);
  }

  const result = await getPublishedMenu(slug);
  const copy = getDictionary(locale).publicMenu;
  if (result.status === "missing") {
    notFound();
  }

  let menuLanguages = result.status === "ready" ? result.menu.enabledLanguages : [];
  if (result.status === "ready") {
    const cookieStore = await cookies();
    const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
    const plan = await loadBusinessEntitlement(result.menu.businessId);
    menuLanguages = publicMenuLanguages(
      result.menu.enabledLanguages,
      result.menu.defaultLanguage,
      plan.featureBilingual,
    );
    const choice = menuLanguageChoice(
      cookieStore.get(LOCALE_COOKIE)?.value,
      result.menu.defaultLanguage,
      locale,
      menuLanguages,
    );
    if (choice.redirect) {
      redirect(
        `/menu/${result.menu.slug}${menuQuerySuffix(query, { "menu-lang": choice.locale })}`,
      );
    }
  }

  if (result.status === "unconfigured") {
    return (
      <main data-public-menu className="flex flex-1 flex-col justify-center">
        <style>{`body > header { display: none !important; }`}</style>
        <StatusPanel title={copy.unavailableTitle} description={copy.unavailableDescription} />
        <p className="mx-auto flex flex-wrap justify-center gap-3 px-6 pb-16 text-center">
          {locales.filter((item) => item !== locale).map((item) => (
            <a key={item} href={`/menu/${slug}?lang=${item}`} hrefLang={item} className="text-sm font-medium underline-offset-4 hover:underline">
              {localeNativeName(item)}
            </a>
          ))}
        </p>
      </main>
    );
  }

  const app = publicApp();
  const jsonLd = menuJsonLd(result.menu, locale, absoluteMenuUrl(result.menu.slug, app.url, app.nodeEnv));
  const dict = getDictionary(locale);
  const user = await getAuthenticatedUser();
  const profile = user ? await getOwnProfile() : null;
  const customerSession = Boolean(user && isCustomerAccount(profile?.account_kind));
  const businessPreview = Boolean(user && !customerSession);
  const floorPromise: Promise<[
    Awaited<ReturnType<typeof listPublishedReservationTables>>,
    Awaited<ReturnType<typeof listPublishedReservationFloorElements>>,
  ]> = result.menu.ordering.reservationEnabled
    ? Promise.all([
        listPublishedReservationTables(result.menu.businessId),
        listPublishedReservationFloorElements(result.menu.businessId),
      ])
    : Promise.resolve([[], []]);
  const [addresses, floor, activeOrders, reorderOrder] = customerSession
    ? await Promise.all([
        listCustomerAddresses(),
        floorPromise,
        listActiveCustomerOrdersForBusiness(result.menu.businessId),
        reorderOrderId
          ? getOwnedOrderForReorder(reorderOrderId, result.menu.businessId)
          : Promise.resolve(null),
      ])
    : [
        [],
        await floorPromise,
        [] as Awaited<ReturnType<typeof listActiveCustomerOrdersForBusiness>>,
        null,
      ];
  const [reservationTables, reservationFloorElements] = floor;
  const initialCartLines = reorderOrder
    ? buildReorderCartLines(reorderOrder.items, locale)
    : [];

  return (
    <div data-public-menu className="flex flex-1 flex-col">
      <style>{`body > header { display: none !important; }`}</style>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /> : null}
      <MenuBeacon slug={result.menu.slug} />
      <MenuView
        menu={result.menu}
        locale={locale}
        copy={copy}
        ordersCopy={dict.orders}
        reservationsCopy={dict.reservations}
        reservationTables={reservationTables}
        reservationFloorElements={reservationFloorElements}
        customerSignedIn={customerSession}
        businessPreview={businessPreview}
        customerUserId={customerSession ? (user?.id ?? null) : null}
        customerName={customerSession ? (profile?.full_name ?? null) : null}
        addresses={addresses}
        activeOrders={activeOrders}
        initialCartLines={initialCartLines}
        initialCouponCode={couponCode}
        languages={menuLanguages}
      />
    </div>
  );
}

function publicApp(): { url: string; nodeEnv: string } {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  try {
    return { url: getPublicEnv().NEXT_PUBLIC_APP_URL, nodeEnv };
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return { url: "", nodeEnv };
    }
    throw error;
  }
}

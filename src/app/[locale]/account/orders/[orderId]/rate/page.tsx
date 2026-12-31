import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { CustomerThemeVars } from "@/components/customer/customer-theme-vars";
import { RateOrderForm } from "@/components/reviews/rate-order-form";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { appearanceStyle } from "@/lib/menus/appearance";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";
import { publicMediaUrl } from "@/lib/businesses/media";
import { getPublicEnv } from "@/lib/env/public";
import { resolveCustomerMenuAppearance } from "@/lib/orders/customer-menu-theme";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { getCustomerOrder } from "@/modules/orders/queries";
import { getCustomerReviewForOrder } from "@/modules/reviews/queries";

type PageProps = {
  params: Promise<{ locale: string; orderId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).reviews.rateTitle,
    robots: { index: false, follow: false },
  };
}

export default async function RateOrderPage({ params, searchParams }: PageProps) {
  const { locale, orderId } = await params;
  if (!isLocale(locale)) notFound();

  await requireCustomerAccount(locale, `/${locale}/account/orders/${orderId}/rate`);

  const order = await getCustomerOrder(orderId);
  if (!order) notFound();

  const existing = await getCustomerReviewForOrder(order.id);
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const copy = getDictionary(locale).reviews;
  const appearance = await resolveCustomerMenuAppearance({ slug: order.businessSlug });
  const themeStyle = appearanceStyle(appearance);

  if (existing && notice !== "saved") {
    return (
      <main
        data-menu-theme={cleanLightThemeAttr(appearance.theme)}
        className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center bg-[var(--menu-bg)] px-4 text-center text-[var(--menu-text)]"
        style={themeStyle}
      >
        <CustomerThemeVars appearance={appearance} />
        <p className="text-lg font-bold">{copy.alreadyRated}</p>
        <p className="mt-2 text-sm text-[var(--menu-text)]/65">{copy.messages.already_reviewed}</p>
        <Link
          href={`/${locale}/account/orders`}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[var(--menu-primary)] px-5 text-sm font-bold text-[var(--menu-on-primary)]"
        >
          {copy.backToOrders}
        </Link>
      </main>
    );
  }

  if (order.status !== "completed" && notice !== "saved") {
    return (
      <main
        data-menu-theme={cleanLightThemeAttr(appearance.theme)}
        className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center bg-[var(--menu-bg)] px-4 text-center text-[var(--menu-text)]"
        style={themeStyle}
      >
        <CustomerThemeVars appearance={appearance} />
        <p className="text-sm text-[var(--menu-text)]/65">{copy.messages.order_not_completed}</p>
        <Link
          href={`/${locale}/account/orders`}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[var(--menu-primary)] px-5 text-sm font-bold text-[var(--menu-on-primary)]"
        >
          {copy.backToOrders}
        </Link>
      </main>
    );
  }

  let logoUrl: string | null = null;
  if (order.businessLogoPath) {
    try {
      logoUrl = publicMediaUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, order.businessLogoPath);
    } catch {
      logoUrl = null;
    }
  }

  return (
    <main
      data-menu-theme={cleanLightThemeAttr(appearance.theme)}
      className="min-h-dvh bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={themeStyle}
    >
      <CustomerThemeVars appearance={appearance} />
      <header className="sticky top-0 z-10 border-b border-[var(--menu-primary)]/10 bg-[var(--menu-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-12 max-w-lg items-center gap-2 px-2">
          <Link
            href={`/${locale}/account/orders`}
            aria-label={copy.backToOrders}
            className="grid size-10 place-items-center rounded-full text-[var(--menu-primary)] hover:bg-[var(--menu-primary)]/10"
          >
            <ChevronLeft className="size-5 rtl:rotate-180" />
          </Link>
          <h1 className="flex-1 pe-10 text-center text-base font-bold">{copy.rateTitle}</h1>
        </div>
      </header>

      <RateOrderForm
        locale={locale}
        orderId={order.id}
        businessName={order.businessName ?? copy.rateStore}
        logoUrl={logoUrl}
        items={order.items}
        copy={copy}
        notice={notice}
      />
    </main>
  );
}

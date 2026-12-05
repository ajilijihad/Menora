import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerOrdersLive } from "@/components/customer/customer-orders-live";
import { LoadingState } from "@/components/states/loading-state";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { formatMoney } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { publicMediaUrl } from "@/lib/businesses/media";
import { getAuthenticatedUser } from "@/modules/auth";
import { listCustomerOrders, type MenuOrderRecord } from "@/modules/orders/queries";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.myOrders, robots: { index: false, follow: false } };
}

export default function CustomerOrdersPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingState fullscreen />}>
      <CustomerOrdersContent params={params} />
    </Suspense>
  );
}

async function CustomerOrdersContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/account/orders`)}`);
  }

  const copy = getDictionary(locale).orders;
  const orders = await listCustomerOrders();
  const supabaseUrl = safeSupabaseUrl();

  return (
    <CustomerAppShell locale={locale} copy={copy}>
      <CustomerOrdersLive userId={user.id} />
      <h1 className="text-[1.75rem] font-bold tracking-tight">{copy.myOrders}</h1>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[#f5f5f5] px-5 py-10 text-center">
          <p className="font-semibold">{copy.emptyTitle}</p>
          <p className="mt-2 text-sm text-[#8a8a8a]">{copy.emptyDescription}</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-black/5">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              locale={locale}
              copy={copy}
              logoUrl={publicMediaUrl(supabaseUrl, order.businessLogoPath)}
            />
          ))}
        </ul>
      )}
    </CustomerAppShell>
  );
}

function OrderCard({
  order,
  locale,
  copy,
  logoUrl,
}: {
  order: MenuOrderRecord;
  locale: Locale;
  copy: ReturnType<typeof getDictionary>["orders"];
  logoUrl: string | null;
}) {
  const name = order.businessName ?? copy.orderCode;
  const menuHref = order.businessSlug ? `/${locale}/menu/${order.businessSlug}` : null;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const summary = order.items
    .slice(0, 3)
    .map((item) => `${item.quantity} × ${locale === "ar" && item.nameAr ? item.nameAr : item.name}`)
    .join(", ");
  const more = order.items.length > 3 ? "…" : "";

  return (
    <li className="py-5">
      <div className="flex items-start gap-3">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[#f0f0f0]">
          {logoUrl ? (
            // Storage host is project-specific; avoid next/image remotePatterns.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" width={44} height={44} className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-sm font-bold text-[#666]">
              {name.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            {menuHref ? (
              <Link href={menuHref} className="inline-flex min-w-0 items-center gap-0.5 font-semibold">
                <span className="truncate">{name}</span>
                <ChevronRight className="size-4 shrink-0 opacity-50 rtl:rotate-180" />
              </Link>
            ) : (
              <p className="truncate font-semibold">{name}</p>
            )}
            <p className="shrink-0 text-sm font-semibold tabular-nums">
              {formatMoney(order.totalCents, order.currency, locale)}
            </p>
          </div>
          <p className="mt-1 text-sm text-[#8a8a8a]">
            {copy.status[order.status]}
            {" · "}
            {copy.completionTime}: {formatWhen(order.createdAt, locale)}
          </p>
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-[#9a9a9a]">
            {copy.itemsCount.replace("{count}", String(itemCount))}
            {summary ? `: ${summary}${more}` : null}
          </p>
          {menuHref ? (
            <div className="mt-3">
              <Link
                href={menuHref}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#f5c518] px-4 text-sm font-bold text-black"
              >
                {copy.orderAgain}
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function safeSupabaseUrl(): string {
  try {
    return getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  } catch (error) {
    if (error instanceof EnvConfigError) return "";
    throw error;
  }
}

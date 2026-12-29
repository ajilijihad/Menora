import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { AddressDialog } from "@/components/customer/address-dialog";
import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { deleteCustomerAddressAction, saveCustomerAddressAction } from "@/modules/orders/actions";
import { listCustomerAddresses } from "@/modules/orders/queries";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.myAddresses, robots: { index: false, follow: false } };
}

export default function CustomerAddressesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<LoadingState fullscreen />}>
      <AddressesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function AddressesContent({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireCustomerAccount(locale, `/${locale}/account/addresses`);

  const copy = getDictionary(locale).orders;
  const addresses = await listCustomerAddresses();
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;

  return (
    <CustomerAppShell locale={locale} copy={copy}>
      <div className="flex items-center gap-2">
        <Link
          href={`/${locale}/account`}
          className="grid size-10 place-items-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] text-[var(--menu-primary)]"
          aria-label={copy.accountTitle}
        >
          <ChevronLeft className="size-5 rtl:rotate-180" />
        </Link>
        <h1 className="text-[1.5rem] font-bold tracking-tight">{copy.myAddresses}</h1>
      </div>

      {noticeText ? (
        <div className="mt-4">
          <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice>
        </div>
      ) : null}

      {addresses.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-5 py-8 text-center text-sm text-[var(--menu-text)]/60">
          {copy.noAddresses}
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-[var(--menu-primary)]/10">
          {addresses.map((address) => (
            <li key={address.id} className="py-4">
              <p className="font-semibold">
                {address.label}
                {address.isDefault ? (
                  <span className="ms-2 text-xs font-medium text-[var(--menu-text)]/60">{copy.setDefault}</span>
                ) : null}
              </p>
              <p className="mt-1 text-sm text-[var(--menu-text)]/60">{address.line1}</p>
              {address.notes ? <p className="mt-1 text-sm text-[var(--menu-text)]/60">{address.notes}</p> : null}
              <form action={deleteCustomerAddressAction} className="mt-3">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="addressId" value={address.id} />
                <button type="submit" className="text-sm font-medium text-red-600">
                  {copy.deleteAddress}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <AddressDialog title={copy.addAddress} closeLabel={copy.myAddresses}>
      <form action={saveCustomerAddressAction} className="space-y-3">
        <input type="hidden" name="locale" value={locale} />
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">{copy.addressLabel}</span>
          <input
            name="label"
            required
            maxLength={40}
            placeholder="Home"
            className="h-11 rounded-2xl border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">{copy.addressLine}</span>
          <input
            name="line1"
            required
            maxLength={300}
            className="h-11 rounded-2xl border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">{copy.addressNotes}</span>
          <input
            name="notes"
            maxLength={300}
            className="h-11 rounded-2xl border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isDefault" defaultChecked={addresses.length === 0} />
          <span>{copy.setDefault}</span>
        </label>
        <button
          type="submit"
          className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)]"
        >
          {copy.saveAddress}
        </button>
      </form>
      </AddressDialog>
    </CustomerAppShell>
  );
}

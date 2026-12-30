import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, MapPin, Pencil } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { AddressDeleteButton } from "@/components/customer/address-delete-button";
import { AddressDialog } from "@/components/customer/address-dialog";
import { AddressForm } from "@/components/customer/address-form";
import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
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
    <Suspense fallback={<CustomerLoadingFallback />}>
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
        <ul className="mt-5 grid gap-3">
          {addresses.map((address) => (
            <li
              key={address.id}
              className="rounded-3xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-4 py-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-[var(--menu-bg)] text-[var(--menu-primary)]">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="truncate">{address.label}</span>
                    {address.isDefault ? (
                      <span className="rounded-full bg-[var(--menu-primary)]/12 px-2 py-0.5 text-[11px] font-medium text-[var(--menu-primary)]">
                        {copy.setDefault}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[var(--menu-text)]/65">{address.line1}</p>
                  {address.notes ? <p className="mt-1 text-sm text-[var(--menu-text)]/55">{address.notes}</p> : null}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <AddressDialog
                    title={copy.editAddress}
                    closeLabel={copy.myAddresses}
                    triggerLabel={copy.editAddress}
                    trigger={<Pencil className="size-4" aria-hidden="true" />}
                    triggerClassName="grid size-10 place-items-center rounded-full bg-[var(--menu-bg)] text-[var(--menu-primary)]"
                  >
                    <AddressForm locale={locale} copy={copy} defaultChecked={address.isDefault} address={address} />
                  </AddressDialog>
                  <AddressDeleteButton
                    locale={locale}
                    addressId={address.id}
                    deleteLabel={copy.deleteAddress}
                    title={copy.deleteAddressTitle}
                    body={copy.deleteAddressBody}
                    confirmLabel={copy.deleteAddress}
                    cancelLabel={copy.cancel}
                    pendingLabel={copy.deletingAddress}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AddressDialog title={copy.addAddress} closeLabel={copy.myAddresses}>
        <AddressForm locale={locale} copy={copy} defaultChecked={addresses.length === 0} />
      </AddressDialog>
    </CustomerAppShell>
  );
}

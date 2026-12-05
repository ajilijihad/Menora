import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { LoadingState } from "@/components/states/loading-state";
import { isLocale } from "@/lib/i18n/locales";

type BillingRedirectProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export default function BusinessBillingRedirect({ params }: BillingRedirectProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <BillingRedirectContent params={params} />
    </Suspense>
  );
}

async function BillingRedirectContent({ params }: BillingRedirectProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  redirect(`/${locale}/dashboard/billing`);
  return null;
}

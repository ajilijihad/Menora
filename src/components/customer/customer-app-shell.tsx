import type { ReactNode } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";

import { CustomerBottomNav } from "./customer-bottom-nav";

type Props = {
  locale: Locale;
  copy: OrdersCopy;
  children: ReactNode;
};

export function CustomerAppShell({ locale, copy, children }: Props) {
  return (
    <div
      data-customer-app=""
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-white text-[#111]"
    >
      <div className="flex flex-1 flex-col px-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        {children}
      </div>
      <CustomerBottomNav locale={locale} copy={copy} />
    </div>
  );
}

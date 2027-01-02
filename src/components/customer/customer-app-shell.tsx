import type { ReactNode } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { appearanceStyle } from "@/lib/menus/appearance";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";
import { resolveCustomerMenuAppearance } from "@/lib/orders/customer-menu-theme";

import { CustomerBottomNav } from "./customer-bottom-nav";
import { CustomerThemeVars } from "./customer-theme-vars";

type Props = {
  locale: Locale;
  copy: OrdersCopy;
  children: ReactNode;
  slug?: string | null;
};

export async function CustomerAppShell({ locale, copy, children, slug }: Props) {
  const appearance = await resolveCustomerMenuAppearance({ slug });

  return (
    <div
      data-customer-app=""
      data-menu-theme={cleanLightThemeAttr(appearance.theme)}
      className="min-h-dvh w-full bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={appearanceStyle(appearance)}
    >
      <CustomerThemeVars appearance={appearance} />
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
        <div className="relative flex flex-1 flex-col px-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
          {children}
        </div>
      </div>
      <CustomerBottomNav locale={locale} copy={copy} />
    </div>
  );
}

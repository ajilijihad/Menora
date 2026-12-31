import Link from "next/link";
import type { ReactNode } from "react";

import { CustomerThemeVars } from "@/components/customer/customer-theme-vars";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { appearanceStyle } from "@/lib/menus/appearance";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";
import { resolveCustomerMenuAppearance } from "@/lib/orders/customer-menu-theme";

type Props = {
  locale: Locale;
  copy: OrdersCopy;
  title: string;
  body: string;
  backHref: string | null;
  englishHref: string;
  arabicHref: string;
  nextPath?: string | null;
  children: ReactNode;
};

export async function CustomerAuthShell({
  locale,
  copy,
  title,
  body,
  backHref,
  englishHref,
  arabicHref,
  nextPath,
  children,
}: Props) {
  const appearance = await resolveCustomerMenuAppearance({ nextPath: nextPath ?? backHref });

  return (
    <main
      data-customer-auth=""
      data-menu-theme={cleanLightThemeAttr(appearance.theme)}
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[var(--menu-bg)] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-[var(--menu-text)]"
      style={appearanceStyle(appearance)}
    >
      <CustomerThemeVars appearance={appearance} />
      <div className="mb-6 flex items-center justify-between gap-3">
        {backHref ? (
          <Link
            href={backHref}
            className="rounded-full border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3 py-1.5 text-sm font-medium text-[var(--menu-primary)]"
          >
            {copy.customerBackToMenu}
          </Link>
        ) : (
          <span />
        )}
        <Link
          href={locale === "ar" ? englishHref : arabicHref}
          className="text-sm font-medium text-[var(--menu-primary)] underline-offset-4 hover:underline"
        >
          {locale === "ar" ? "EN" : "عربي"}
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <div className="rounded-[1.75rem] border border-[var(--menu-primary)]/15 bg-[color-mix(in_srgb,var(--menu-bg)_88%,white)] p-5 shadow-[0_12px_40px_rgba(28,25,23,0.08)] sm:p-6">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--menu-primary)]">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--menu-text)]/70">{body}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

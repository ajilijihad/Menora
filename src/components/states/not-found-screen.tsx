import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { BrandLockup } from "@/components/brand-lockup";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localeDir, localeNativeName, locales, replaceLocalePrefix, type Locale } from "@/lib/i18n/locales";

type NotFoundScreenProps = {
  locale: Locale;
  pathname?: string | null;
  standalone?: boolean;
  brandName?: string;
  logoUrl?: string | null;
};

export function NotFoundScreen({
  locale,
  pathname,
  standalone = false,
  brandName,
  logoUrl = null,
}: NotFoundScreenProps) {
  const dict = getDictionary(locale);
  const homeHref = `/${locale}`;
  const currentPath = pathname && pathname.startsWith("/") ? pathname : homeHref;
  const name = brandName?.trim() || dict.brand;

  return (
    <main lang={locale} dir={localeDir(locale)} className="relative flex min-h-[70dvh] flex-1 flex-col items-center justify-center overflow-hidden px-4 py-10 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -start-16 size-80 rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 end-0 size-64 rounded-full bg-brand/5 blur-3xl" />

      <div className="relative flex w-full max-w-lg flex-col items-center">
        {standalone ? (
          <Link
            href={homeHref}
            className="mb-6 rounded-xl text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <BrandLockup name={name} logoUrl={logoUrl} />
          </Link>
        ) : null}

        <section className="w-full rounded-[28px] border border-line bg-surface px-6 py-8 text-center shadow-[var(--shadow-card)] sm:px-10 sm:py-10">
          <p className="text-sm font-semibold tracking-[0.28em] text-brand">404</p>
          <h1 className="mt-3 text-[1.75rem] font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.states.notFoundTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted sm:text-base sm:leading-7">
            {dict.states.notFoundDescription}
          </p>
          <Link
            href={homeHref}
            className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            {dict.states.backHome}
          </Link>
        </section>

        {standalone ? (
          <nav aria-label={dict.language.switchTo} className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {locales.map((item) => {
              const href = replaceLocalePrefix(currentPath, item);
              const current = item === locale;
              return (
                <Link
                  key={item}
                  href={href}
                  hrefLang={item}
                  aria-current={current ? "page" : undefined}
                  className={`inline-flex h-9 items-center rounded-full px-3 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    current
                      ? "bg-brand/10 text-brand"
                      : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  {localeNativeName(item)}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
    </main>
  );
}

"use client";

import { Globe } from "lucide-react";

import { LocaleSwitchLink } from "@/components/navigation/locale-switch-link";
import { localeNativeName, locales, replaceLocalePrefix, type Locale } from "@/lib/i18n/locales";

type LocaleSwitcherProps = {
  locale: Locale;
  pathname: string;
  query?: string;
  label: string;
  className?: string;
  menuClassName?: string;
};

export function LocaleSwitcher({
  locale,
  pathname,
  query = "",
  label,
  className,
  menuClassName,
}: LocaleSwitcherProps) {
  const suffix = query ? `?${query}` : "";

  return (
    <details className="relative">
      <summary
        aria-label={label}
        className={
          className
          ?? "inline-flex h-10 cursor-pointer list-none items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden"
        }
      >
        <Globe className="size-4 text-muted" aria-hidden="true" />
        <span>{localeNativeName(locale)}</span>
      </summary>
      <div
        className={
          menuClassName
          ?? "absolute end-0 z-30 mt-2 min-w-36 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-[var(--shadow-card)]"
        }
      >
        {locales.map((item) => {
          const href = `${replaceLocalePrefix(pathname, item)}${suffix}`;
          const current = item === locale;
          return (
            <LocaleSwitchLink
              key={item}
              href={href}
              hrefLang={item}
              aria-current={current ? "true" : undefined}
              className={`flex min-h-10 items-center px-3 text-sm ${current ? "font-semibold text-brand" : "text-foreground hover:bg-surface-muted"}`}
            >
              {localeNativeName(item)}
            </LocaleSwitchLink>
          );
        })}
      </div>
    </details>
  );
}

import Link from "next/link";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { signOutAction } from "@/modules/auth/actions";

import { Notice } from "./notice";

export function CustomerBusinessSession({
  locale,
  copy,
  nextPath,
}: {
  locale: Locale;
  copy: OrdersCopy;
  nextPath: string | null;
}) {
  const loginHref = nextPath
    ? `/${locale}/account/login?next=${encodeURIComponent(nextPath)}`
    : `/${locale}/account/login`;

  return (
    <div className="grid gap-4">
      <Notice tone="error">{copy.businessSessionBody}</Notice>
      <Link
        href={`/${locale}/dashboard`}
        className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-semibold text-[var(--menu-on-primary)]"
      >
        {copy.businessSessionDashboard}
      </Link>
      <form action={signOutAction}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={loginHref} />
        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center rounded-full border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] text-sm font-semibold text-[var(--menu-text)]"
        >
          {copy.businessSessionSwitch}
        </button>
      </form>
    </div>
  );
}

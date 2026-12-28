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
        className="inline-flex h-12 items-center justify-center rounded-full bg-[#ff5722] text-sm font-semibold text-white"
      >
        {copy.businessSessionDashboard}
      </Link>
      <form action={signOutAction}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={loginHref} />
        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center rounded-full border border-black/10 bg-white text-sm font-semibold text-[#1c1917]"
        >
          {copy.businessSessionSwitch}
        </button>
      </form>
    </div>
  );
}

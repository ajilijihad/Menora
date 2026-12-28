import Link from "next/link";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { signOutAction } from "@/modules/auth/actions";

export function MenuPreviewBanner({
  locale,
  slug,
  copy,
}: {
  locale: Locale;
  slug: string;
  copy: OrdersCopy;
}) {
  const loginHref = `/${locale}/account/login?next=${encodeURIComponent(`/${locale}/menu/${slug}`)}`;

  return (
    <div className="border-b border-black/5 bg-[#1c1917] px-4 py-3 text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{copy.previewTitle}</p>
          <p className="mt-1 text-sm leading-5 text-white/75">{copy.previewBody}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            href={`/${locale}/dashboard`}
            className="inline-flex h-10 items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-[#1c1917]"
          >
            {copy.previewDashboard}
          </Link>
          <form action={signOutAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="next" value={loginHref} />
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white sm:w-auto"
            >
              {copy.previewSwitchAccount}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

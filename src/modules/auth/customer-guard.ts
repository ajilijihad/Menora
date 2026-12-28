import "server-only";

import { redirect } from "next/navigation";

import { isCustomerAccount } from "@/lib/auth/account-kind";
import type { Locale } from "@/lib/i18n/locales";

import { getAuthenticatedUser, getOwnProfile } from "./index";

export async function requireCustomerAccount(locale: Locale, nextPath: string) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/${locale}/account/login?next=${encodeURIComponent(nextPath)}`);
  }

  const profile = await getOwnProfile();
  if (!isCustomerAccount(profile?.account_kind)) {
    redirect(`/${locale}/dashboard`);
  }

  return { user, profile };
}

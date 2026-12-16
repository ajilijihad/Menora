import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthScreen } from "@/components/auth/auth-screen";
import { ProfileForm } from "@/components/auth/profile-form";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";
import { profileAvatarUrl } from "@/lib/auth/avatar-url";

type ProfilePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  return { title: getDictionary(locale).nav.profile, robots: { index: false, follow: false } };
}

export default function ProfilePage({ params }: ProfilePageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <ProfileContent params={params} />
    </Suspense>
  );
}

async function ProfileContent({ params }: ProfilePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/dashboard/profile`)}`);
  }

  const profile = await getOwnProfile();

  if (!profile) {
    return (
      <AuthScreen title={dict.nav.profile} description={dict.messages.profile_missing} />
    );
  }

  return (
    <main className="mx-auto flex w-full min-w-0 flex-col gap-4 py-2 sm:gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{dict.nav.profile}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{dict.auth.profileDescription}</p>
      </div>
      <ProfileForm
        locale={locale}
        copy={dict}
        name={profile.full_name}
        email={profile.email ?? user.email ?? ""}
        roleLabel={profile.is_platform_admin ? dict.admin.appointed : dict.admin.member}
        emailConfirmed={Boolean(user.email_confirmed_at)}
        avatarUrl={profileAvatarUrl(profile.avatar_path)}
      />
    </main>
  );
}

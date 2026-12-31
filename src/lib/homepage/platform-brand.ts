import "server-only";

import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { homepageImageUrl } from "@/lib/homepage/media";
import { localizedText } from "@/lib/homepage/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/locales";
import { loadHomepage } from "@/modules/homepage/queries";

export async function loadPlatformBrand(locale: Locale): Promise<{
  name: string;
  logoUrl: string | null;
  brandColor: string;
}> {
  const dict = getDictionary(locale);
  const page = await loadHomepage();
  let logoUrl: string | null = null;

  try {
    logoUrl = homepageImageUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, page.content.site.logoPath);
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }

  return {
    name: localizedText(page.content.site.name, locale).trim() || dict.brand,
    logoUrl,
    brandColor: page.content.site.brandColor,
  };
}

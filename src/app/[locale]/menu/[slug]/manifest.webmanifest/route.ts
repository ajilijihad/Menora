import { isPublicSlug } from "@/lib/businesses/slug";
import { requestHost, shouldResolveCustomHost } from "@/lib/domains/host";
import { getPublicEnv } from "@/lib/env/public";
import { isLocale } from "@/lib/i18n/locales";
import { localizedPublicMenu } from "@/lib/menus/public-menu";
import { getPublishedMenu } from "@/modules/menus/public-query";

type RouteContext = {
  params: Promise<{ locale: string; slug: string }>;
};

function startUrlFor(request: Request, slug: string): string {
  const host = requestHost(request.headers.get("host"));
  try {
    const appHost = new URL(getPublicEnv().NEXT_PUBLIC_APP_URL).hostname;
    if (shouldResolveCustomHost(host, appHost)) {
      return "/";
    }
  } catch {
    // Keep the public menu path when the app URL is unavailable.
  }
  return `/menu/${slug}`;
}

export async function GET(request: Request, context: RouteContext) {
  const { locale, slug } = await context.params;
  if (!isLocale(locale) || !isPublicSlug(slug)) {
    return new Response(null, { status: 404 });
  }

  const result = await getPublishedMenu(slug);
  if (result.status !== "ready") {
    return new Response(null, { status: 404 });
  }

  const menu = localizedPublicMenu(result.menu, locale);
  const startUrl = startUrlFor(request, menu.slug);
  const icons = [
    {
      src: `/api/menu-app-icon?slug=${menu.slug}&size=192`,
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: `/api/menu-app-icon?slug=${menu.slug}&size=512`,
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
  ];

  return Response.json(
    {
      id: startUrl,
      name: menu.name,
      short_name: menu.name.slice(0, 12),
      description: menu.description ?? menu.name,
      start_url: startUrl,
      scope: "/",
      display: "standalone",
      background_color: menu.appearance.background,
      theme_color: menu.appearance.primary,
      lang: locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      icons,
    },
    {
      headers: {
        "Content-Type": "application/manifest+json",
        "Cache-Control": "public, max-age=60",
      },
    },
  );
}

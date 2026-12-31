import { getVerifiedUser } from "@/modules/auth";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export async function GET(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const localeParam = url.searchParams.get("locale");
  const locale = localeParam === "ar" || localeParam === "fr" ? localeParam : "en";
  if (query.length < 3 || query.length > 300) {
    return Response.json({ ok: false }, { status: 422 });
  }

  const nominatim = new URL(NOMINATIM_URL);
  nominatim.searchParams.set("format", "jsonv2");
  nominatim.searchParams.set("q", query);
  nominatim.searchParams.set("accept-language", locale);
  nominatim.searchParams.set("limit", "1");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://menora";
  try {
    const response = await fetch(nominatim, {
      headers: {
        Accept: "application/json",
        "User-Agent": `Menora/1.0 (${appUrl})`,
      },
      cache: "no-store",
    });
    if (!response.ok) {
      return Response.json({ ok: false }, { status: 502 });
    }
    const payload = (await response.json()) as Array<{ lat?: unknown; lon?: unknown }>;
    const first = payload[0];
    const lat = typeof first?.lat === "string" ? Number(first.lat) : NaN;
    const lng = typeof first?.lon === "string" ? Number(first.lon) : NaN;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return Response.json({ ok: false }, { status: 404 });
    }
    return Response.json({ ok: true, lat, lng });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
}

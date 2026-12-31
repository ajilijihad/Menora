import { getVerifiedUser } from "@/modules/auth";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse";

function parseCoord(value: string | null, min: number, max: number): number | null {
  if (!value) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

export async function GET(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const url = new URL(request.url);
  const lat = parseCoord(url.searchParams.get("lat"), -90, 90);
  const lng = parseCoord(url.searchParams.get("lng"), -180, 180);
  const localeParam = url.searchParams.get("locale");
  const locale = localeParam === "ar" || localeParam === "fr" ? localeParam : "en";
  if (lat == null || lng == null) {
    return Response.json({ ok: false }, { status: 422 });
  }

  const nominatim = new URL(NOMINATIM_URL);
  nominatim.searchParams.set("format", "jsonv2");
  nominatim.searchParams.set("lat", String(lat));
  nominatim.searchParams.set("lon", String(lng));
  nominatim.searchParams.set("accept-language", locale);
  nominatim.searchParams.set("zoom", "18");
  nominatim.searchParams.set("addressdetails", "0");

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
    const payload = (await response.json()) as { display_name?: unknown };
    const address = typeof payload.display_name === "string" ? payload.display_name.trim() : "";
    if (address.length < 3) {
      return Response.json({ ok: false }, { status: 404 });
    }
    return Response.json({ ok: true, address: address.slice(0, 300) });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
}

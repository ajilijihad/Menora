import sharp from "sharp";

import { isPublicSlug } from "@/lib/businesses/slug";
import { solidPng } from "@/lib/menus/app-icon";
import { getPublishedMenu } from "@/modules/menus/public-query";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") ?? "";
  const size = url.searchParams.get("size") === "192" ? 192 : 512;
  if (!isPublicSlug(slug)) {
    return new Response(null, { status: 404 });
  }

  const result = await getPublishedMenu(slug);
  if (result.status !== "ready") {
    return new Response(null, { status: 404 });
  }

  const logoUrl = result.menu.logoUrl;
  if (logoUrl) {
    try {
      const response = await fetch(logoUrl, { cache: "no-store" });
      if (response.ok) {
        const input = Buffer.from(await response.arrayBuffer());
        const png = await sharp(input)
          .resize(size, size, {
            fit: "contain",
            background: { r: 255, g: 255, b: 255, alpha: 1 },
          })
          .png()
          .toBuffer();
        return new Response(new Uint8Array(png), {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=300",
          },
        });
      }
    } catch {
      // Fall through to the letter icon when the logo cannot be read.
    }
  }

  const png = solidPng(size, result.menu.appearance.primary);
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=300",
    },
  });
}

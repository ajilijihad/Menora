"use client";

import type { CSSProperties } from "react";

import { MenuImage } from "@/components/public-menu/menu-image";
import { appearanceStyle, type MenuAppearance } from "@/lib/menus/appearance";
import type { PublicMenu } from "@/lib/menus/public-menu";

export function themeStyle(appearance: MenuAppearance, scheme: "light" | "dark"): CSSProperties {
  return {
    ...appearanceStyle(appearance),
    colorScheme: scheme,
  };
}

export function heroSource(menu: PublicMenu): string | null {
  if (menu.coverUrl) {
    return menu.coverUrl;
  }

  for (const category of menu.categories) {
    const photo = category.products.find((product) => product.imageUrls[0])?.imageUrls[0];
    if (photo) {
      return photo;
    }
  }

  return null;
}

export function ProductPhoto({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string | null;
  alt: string;
  className: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div aria-hidden="true" className={`${className} bg-[color-mix(in_srgb,currentColor_12%,transparent)]`} />;
  }

  return (
    <MenuImage
      src={src}
      alt={alt}
      width={720}
      height={540}
      priority={priority}
      className={`${className} object-cover`}
    />
  );
}

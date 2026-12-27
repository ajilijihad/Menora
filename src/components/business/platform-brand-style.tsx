import { brandHoverColor, defaultBrandColor, parseBrandColor } from "@/lib/businesses/brand-color";

export function PlatformBrandStyle({ color }: { color: string }) {
  const brand = parseBrandColor(color) ?? defaultBrandColor;
  const hover = brandHoverColor(brand);
  return (
    <style>{`html,html[data-theme="dark"],html[data-theme="light"],html:not([data-theme="light"]){--brand:${brand};--brand-hover:${hover}}`}</style>
  );
}

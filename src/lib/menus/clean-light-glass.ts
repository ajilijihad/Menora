export function cleanLightThemeAttr(theme: string | null | undefined): "clean-light" | undefined {
  return theme === "clean-light" ? "clean-light" : undefined;
}

export const cleanLightGlass =
  "border border-[color-mix(in_srgb,var(--menu-card)_70%,white)] bg-[var(--menu-card)] shadow-[0_12px_40px_rgba(80,40,10,0.12)] backdrop-blur-xl";

export const cleanLightGlassSoft =
  "border border-[color-mix(in_srgb,var(--menu-card)_60%,white)] bg-[color-mix(in_srgb,var(--menu-card)_70%,transparent)] shadow-[0_8px_24px_rgba(80,40,10,0.08)] backdrop-blur-lg";

export function cleanLightThemeAttr(theme: string | null | undefined): "clean-light" | undefined {
  return theme === "clean-light" ? "clean-light" : undefined;
}

export const cleanLightGlass =
  "border border-white/60 bg-white/40 shadow-[0_12px_40px_rgba(80,40,10,0.12)] backdrop-blur-xl";

export const cleanLightGlassSoft =
  "border border-white/50 bg-white/30 shadow-[0_8px_24px_rgba(80,40,10,0.08)] backdrop-blur-lg";

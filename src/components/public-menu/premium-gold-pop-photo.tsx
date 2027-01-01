import { MenuImage } from "@/components/public-menu/menu-image";

/** Experimental Premium Gold photo: keep the uploaded picture intact and lift it off the card. */
export function PremiumGoldPopPhoto({
  src,
  alt,
  compact = false,
}: {
  src: string | null;
  alt: string;
  compact?: boolean;
}) {
  if (!src) {
    return (
      <div
        aria-hidden="true"
        className={compact ? "aspect-[4/3] w-full rounded-[var(--menu-radius)] bg-[var(--menu-text)]/10" : "mx-auto aspect-[4/3] w-[78%] rounded-[1.2rem] bg-[var(--menu-text)]/10"}
      />
    );
  }

  return (
    <div
      className={`relative mx-auto flex w-full items-end justify-center [perspective:900px] ${
        compact ? "h-20 @xl:h-24" : "h-28 @xl:h-32"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute bottom-1 h-3 w-[58%] rounded-[100%] bg-[var(--menu-text)]/20 blur-md transition duration-300 group-hover:w-[64%]"
      />
      <MenuImage
        src={src}
        alt={alt}
        width={720}
        height={540}
        className="relative z-[1] max-h-full w-auto max-w-[92%] origin-bottom rounded-[var(--menu-radius)] object-contain shadow-[0_10px_16px_color-mix(in_srgb,var(--menu-bg)_55%,black)] transition duration-300 group-hover:-translate-y-1"
        style={{ transform: compact ? "rotateX(10deg) rotateZ(-2deg)" : "rotateX(12deg) rotateZ(-3deg)" }}
      />
    </div>
  );
}

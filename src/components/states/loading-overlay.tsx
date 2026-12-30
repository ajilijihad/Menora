import { LoaderMark } from "@/components/states/loader-mark";

export function LoadingOverlay({
  label = "Loading",
  fill = false,
  fullscreen = false,
  imageUrl,
  tone = "platform",
}: {
  label?: string;
  fill?: boolean;
  fullscreen?: boolean;
  imageUrl?: string | null;
  tone?: "platform" | "menu";
}) {
  const coverViewport = fullscreen || !fill;
  const menuTone = tone === "menu";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      data-page-loading={fill || fullscreen ? "" : undefined}
      className={
        menuTone
          ? coverViewport
            ? "fixed inset-0 z-[90] grid place-items-center bg-[var(--menu-bg,#f6f3ea)]"
            : "absolute inset-0 z-[90] grid place-items-center bg-[var(--menu-bg,#f6f3ea)]"
          : coverViewport
            ? "fixed inset-0 z-[90] grid place-items-center bg-background/45 backdrop-blur-md"
            : "absolute inset-0 z-[90] grid place-items-center bg-background/45 backdrop-blur-md"
      }
    >
      <span className="sr-only">{label}</span>
      <LoaderMark label={label} imageUrl={imageUrl} tone={tone} />
    </div>
  );
}

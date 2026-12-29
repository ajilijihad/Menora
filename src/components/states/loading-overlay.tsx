import { LoaderMark } from "@/components/states/loader-mark";

export function LoadingOverlay({
  label = "Loading",
  fill = false,
  fullscreen = false,
  imageUrl,
}: {
  label?: string;
  fill?: boolean;
  fullscreen?: boolean;
  imageUrl?: string | null;
}) {
  const coverViewport = fullscreen || !fill;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      data-page-loading={fill || fullscreen ? "" : undefined}
      className={
        coverViewport
          ? "fixed inset-0 z-[90] grid place-items-center bg-background/45 backdrop-blur-md"
          : "absolute inset-0 z-[90] grid place-items-center bg-background/45 backdrop-blur-md"
      }
    >
      <span className="sr-only">{label}</span>
      <LoaderMark label={label} imageUrl={imageUrl} />
    </div>
  );
}

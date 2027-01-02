import { LoaderMark } from "@/components/states/loader-mark";

export function LoadingOverlay({
  label = "Loading",
  fill = false,
  fullscreen = false,
}: {
  label?: string;
  fill?: boolean;
  fullscreen?: boolean;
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
          ? "fixed inset-0 z-[90] grid place-items-center bg-[#f7f9fc]"
          : "absolute inset-0 z-[90] grid place-items-center bg-[#f7f9fc]"
      }
    >
      <span className="sr-only">{label}</span>
      <LoaderMark label={label} />
    </div>
  );
}

import { LoaderMark } from "@/components/states/loader-mark";

export function LoadingOverlay({
  label = "Loading",
  fill = false,
  imageUrl,
}: {
  label?: string;
  fill?: boolean;
  imageUrl?: string | null;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      data-page-loading={fill ? "" : undefined}
      className="fixed inset-0 z-[90] grid place-items-center bg-background/45 backdrop-blur-md"
    >
      <span className="sr-only">{label}</span>
      <LoaderMark label={label} imageUrl={imageUrl} />
    </div>
  );
}

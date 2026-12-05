type LoadingStateProps = {
  label?: string;
  /** Stretch inside a content pane (dashboard). */
  fill?: boolean;
  /** Cover the viewport with blur until the page is ready. */
  fullscreen?: boolean;
};

export function LoadingState({
  label = "Loading",
  fill = false,
  fullscreen = false,
}: LoadingStateProps) {
  const spinner = (
    <span
      className="size-11 animate-spin rounded-full border-[3px] border-line border-t-brand"
      aria-hidden="true"
    />
  );

  if (fullscreen) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={label}
        className="fixed inset-0 z-[90] grid place-items-center bg-background/40 backdrop-blur-md"
      >
        <span className="sr-only">{label}</span>
        {spinner}
      </div>
    );
  }

  return (
    <section
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className={
        fill
          ? "flex h-full min-h-[12rem] w-full flex-col items-center justify-center px-6 py-10"
          : "mx-auto flex w-full max-w-lg flex-col items-center justify-center px-6 py-16"
      }
    >
      <span className="sr-only">{label}</span>
      {spinner}
    </section>
  );
}

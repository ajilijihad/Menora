type LoadingStateProps = {
  label?: string;
  /** Stretch inside a content pane (dashboard). */
  fill?: boolean;
  /** Cover the viewport with blur until the page is ready. */
  fullscreen?: boolean;
};

function LoaderMark({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="relative grid size-14 place-items-center" aria-hidden="true">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-brand/25" />
        <span className="relative grid size-12 place-items-center rounded-2xl bg-brand text-lg font-extrabold tracking-tight text-white shadow-[0_10px_24px_-10px_color-mix(in_oklab,var(--brand)_80%,transparent)]">
          M
        </span>
      </span>

      <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-brand" aria-hidden="true">
        {label}
        <span className="inline-flex items-end gap-1.5 pb-0.5">
          <span className="size-2 animate-[loader-dot_0.9s_ease-in-out_infinite] rounded-full bg-brand [animation-delay:0ms]" />
          <span className="size-2 animate-[loader-dot_0.9s_ease-in-out_infinite] rounded-full bg-brand [animation-delay:150ms]" />
          <span className="size-2 animate-[loader-dot_0.9s_ease-in-out_infinite] rounded-full bg-brand [animation-delay:300ms]" />
        </span>
      </p>
    </div>
  );
}

export function LoadingState({
  label = "Loading",
  fill = false,
  fullscreen = false,
}: LoadingStateProps) {
  const content = (
    <>
      <span className="sr-only">{label}</span>
      <LoaderMark label={label} />
    </>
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
        {content}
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
          ? "flex min-h-[min(28rem,70dvh)] w-full flex-col items-center justify-center px-6 py-10"
          : "mx-auto flex w-full max-w-lg flex-col items-center justify-center px-6 py-16"
      }
    >
      {content}
    </section>
  );
}

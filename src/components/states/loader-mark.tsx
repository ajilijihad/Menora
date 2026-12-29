"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

function readLoaderSrc() {
  return document.documentElement.getAttribute("data-loader-src");
}

export function LoaderMark({
  label,
  imageUrl,
  showLabel = true,
}: {
  label: string;
  imageUrl?: string | null;
  showLabel?: boolean;
}) {
  const storedSrc = useSyncExternalStore(subscribe, readLoaderSrc, () => null);
  const src = imageUrl || storedSrc;

  return (
    <div className="platform-loader flex flex-col items-center gap-4">
      {src ? (
        // Animated GIF and SVG loaders need a real image element so their frames keep moving.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-20 w-auto max-w-[min(16rem,70vw)] object-contain" />
      ) : (
        <span className="relative grid size-14 place-items-center" aria-hidden="true">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-brand/25" />
          <span className="relative grid size-12 place-items-center rounded-2xl bg-brand text-lg font-extrabold tracking-tight text-white shadow-[0_10px_24px_-10px_color-mix(in_oklab,var(--brand)_80%,transparent)]">
            M
          </span>
        </span>
      )}

      {showLabel ? (
        <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-brand" aria-hidden="true">
          {label}
          <span className="inline-flex items-end gap-1.5 pb-0.5">
            <span className="size-2 animate-[loader-dot_0.9s_ease-in-out_infinite] rounded-full bg-brand [animation-delay:0ms]" />
            <span className="size-2 animate-[loader-dot_0.9s_ease-in-out_infinite] rounded-full bg-brand [animation-delay:150ms]" />
            <span className="size-2 animate-[loader-dot_0.9s_ease-in-out_infinite] rounded-full bg-brand [animation-delay:300ms]" />
          </span>
        </p>
      ) : null}
    </div>
  );
}

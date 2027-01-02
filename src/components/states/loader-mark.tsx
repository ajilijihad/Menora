"use client";

import { usePlatformLoaderUrl } from "@/components/business/platform-loader-provider";

export function LoaderMark({
  label,
  showLabel = true,
}: {
  label: string;
  showLabel?: boolean;
}) {
  const imageUrl = usePlatformLoaderUrl();

  return (
    <div className="flex flex-col items-center gap-3">
      {imageUrl ? (
        // The uploaded loader may be an animated GIF or SVG, so a plain image keeps the frames moving.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          width={72}
          height={72}
          decoding="sync"
          fetchPriority="high"
          className="size-[4.5rem] object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="size-10 animate-spin rounded-full border-2 border-[#ff5a24]/25 border-t-[#ff5a24]"
        />
      )}
      {showLabel ? (
        <p className="text-sm font-semibold tracking-wide text-[#ff5a24]" aria-hidden="true">
          {label}
        </p>
      ) : null}
    </div>
  );
}

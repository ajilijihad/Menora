"use client";

import { useEffect, useState } from "react";

import type { PublicAd } from "@/lib/menus/public-menu";

type Props = {
  ads: PublicAd[];
  label: string;
};

export function MenuAdsBanner({ ads, label }: Props) {
  const [index, setIndex] = useState(0);
  const count = ads.length;

  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [count]);

  if (count === 0) return null;

  const current = ads[index] ?? ads[0];
  if (!current) return null;

  const media = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current.imageUrl}
      alt=""
      className="absolute inset-0 size-full object-cover transition-opacity duration-500"
      loading={index === 0 ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={index === 0 ? "high" : "auto"}
    />
  );

  return (
    <section aria-label={label} className="mt-3">
      <div className="relative overflow-hidden rounded-2xl bg-black/5 shadow-sm ring-1 ring-black/5">
        <div className="relative aspect-[16/7] w-full">
          {current.linkUrl ? (
            <a
              href={current.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute inset-0 block"
            >
              {media}
            </a>
          ) : (
            media
          )}
        </div>

        {count > 1 ? (
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
            {ads.map((ad, i) => (
              <button
                key={ad.id}
                type="button"
                aria-label={`${i + 1} / ${count}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition ${
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

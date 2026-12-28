"use client";

import { useEffect, useRef, useState } from "react";

import type { PublicAd } from "@/lib/menus/public-menu";

type Props = {
  ads: PublicAd[];
  label: string;
};

const desktopImageClass =
  "mx-auto h-auto max-h-48 w-full object-contain @5xl:max-h-56";

const mobileImageClass = "mx-auto h-auto w-full object-contain";

function AdMedia({
  ad,
  eager,
  imageClass,
}: {
  ad: PublicAd;
  eager: boolean;
  imageClass: string;
}) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ad.imageUrl}
      alt=""
      className={imageClass}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
    />
  );

  if (!ad.linkUrl) {
    return image;
  }

  return (
    <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
      {image}
    </a>
  );
}

function AdTile({
  ad,
  eager,
  className,
  imageClass,
}: {
  ad: PublicAd;
  eager: boolean;
  className: string;
  imageClass: string;
}) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <AdMedia ad={ad} eager={eager} imageClass={imageClass} />
    </div>
  );
}

function MobileAdsCarousel({ ads, label }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [index, setIndex] = useState(ads.length > 1 ? 1 : 0);
  const [animate, setAnimate] = useState(false);
  const [paused, setPaused] = useState(false);
  const count = ads.length;
  const loop = count > 1;
  const slides = loop ? [ads[count - 1], ...ads, ads[0]] : ads;
  const gap = 10;
  const slideWidth = width > 0 ? Math.round(width * 0.84) : 0;
  const step = slideWidth + gap;
  const peek = width > 0 ? Math.round((width - slideWidth) / 2) : 0;

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const update = () => {
      setWidth(node.clientWidth);
      setRtl(getComputedStyle(node).direction === "rtl");
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!loop || paused || width === 0) return;
    const timer = window.setInterval(() => {
      setAnimate(true);
      setIndex((current) => current + 1);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [loop, paused, width]);

  useEffect(() => {
    if (!loop) return;
    if (index !== slides.length - 1 && index !== 0) return;
    const timer = window.setTimeout(() => {
      setAnimate(false);
      setIndex(index === 0 ? count : 1);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [count, index, loop, slides.length]);

  const shift = peek - index * step;
  const offset = rtl ? -shift : shift;

  return (
    <section
      aria-label={label}
      className="-mx-4 mt-3 overflow-hidden @md:-mx-5 @xl:hidden"
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
    >
      <div ref={frameRef} className="relative w-full">
        <div
          className="flex items-center"
          style={{
            gap,
            transform: width > 0 ? `translateX(${offset}px)` : undefined,
            transition: animate ? "transform 450ms ease" : "none",
          }}
        >
          {slides.map((ad, slideIndex) => (
            <div
              key={`${ad.id}-${slideIndex}`}
              data-ad-slide=""
              className="shrink-0"
              style={{ width: slideWidth || "84%" }}
            >
              <AdMedia
                ad={ad}
                eager={slideIndex <= 2}
                imageClass={mobileImageClass}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DesktopAds({ ads, label }: Props) {
  const count = ads.length;

  if (count > 3) {
    const loop = [...ads, ...ads];
    return (
      <section
        aria-label={label}
        className="mt-3 hidden overflow-x-auto [scrollbar-width:none] @xl:block [&::-webkit-scrollbar]:hidden"
      >
        <div
          className="menu-ads-track flex w-max gap-3"
          style={{ animationDuration: `${Math.max(count, 4) * 5}s` }}
        >
          {loop.map((ad, index) => (
            <AdTile
              key={`${ad.id}-${index}`}
              ad={ad}
              eager={index < 3}
              imageClass={desktopImageClass}
              className="w-[min(22rem,30vw)] shrink-0"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={label}
      className="mt-3 hidden items-center justify-center gap-3 @xl:flex"
    >
      {ads.map((ad, index) => (
        <AdTile
          key={ad.id}
          ad={ad}
          eager={index === 0}
          imageClass={desktopImageClass}
          className={
            count === 1
              ? "w-full max-w-3xl"
              : count === 2
                ? "w-[calc(50%-0.375rem)] max-w-xl"
                : "min-w-0 flex-1"
          }
        />
      ))}
    </section>
  );
}

export function MenuAdsBanner({ ads, label }: Props) {
  if (ads.length === 0) return null;

  return (
    <>
      <MobileAdsCarousel ads={ads} label={label} />
      <DesktopAds ads={ads} label={label} />
    </>
  );
}

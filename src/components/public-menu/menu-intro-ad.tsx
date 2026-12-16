"use client";

import { X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

import type { PublicAd } from "@/lib/menus/public-menu";

type Props = {
  businessId: string;
  ads: PublicAd[];
  closeLabel: string;
};

function dismissKey(businessId: string) {
  return `menora:intro-ad:${businessId}`;
}

function fingerprint(ads: PublicAd[]) {
  return ads.map((ad) => ad.id).sort().join(",");
}

export function MenuIntroAd({ businessId, ads, closeLabel }: Props) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const count = ads.length;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (count === 0) {
      setOpen(false);
      return;
    }
    try {
      const seen = window.sessionStorage.getItem(dismissKey(businessId));
      if (seen === fingerprint(ads)) {
        setOpen(false);
        return;
      }
    } catch {
      // Ignore storage failures and still show the intro.
    }
    setOpen(true);
    setIndex(0);
  }, [ads, businessId, count]);

  useEffect(() => {
    if (!open || count < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [open, count]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!mounted || !open || count === 0) {
    return null;
  }

  const current = ads[index] ?? ads[0];
  if (!current) {
    return null;
  }

  function dismiss() {
    try {
      window.sessionStorage.setItem(dismissKey(businessId), fingerprint(ads));
    } catch {
      // Ignore storage failures.
    }
    setOpen(false);
  }

  const media = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current.imageUrl}
      alt=""
      className="mx-auto max-h-[min(78dvh,36rem)] w-auto max-w-full object-contain"
      decoding="async"
      fetchPriority="high"
    />
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label={closeLabel}
        onClick={dismiss}
      />
      <div className="relative z-[1] flex w-full max-w-sm flex-col items-center">
        <p id={titleId} className="sr-only">
          {closeLabel}
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={closeLabel}
          className="absolute -top-3 end-0 z-[2] grid size-10 place-items-center rounded-full bg-white text-zinc-800 shadow-lg ring-1 ring-black/10"
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        {current.linkUrl ? (
          <a
            href={current.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block overflow-hidden rounded-[1.75rem] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.55)]"
            onClick={dismiss}
          >
            {media}
          </a>
        ) : (
          <div className="overflow-hidden rounded-[1.75rem] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.55)]">
            {media}
          </div>
        )}

        {count > 1 ? (
          <div className="mt-4 flex items-center justify-center gap-1.5">
            {ads.map((ad, i) => (
              <button
                key={ad.id}
                type="button"
                aria-label={`${i + 1}`}
                onClick={() => setIndex(i)}
                className={`relative h-1.5 rounded-full transition-all before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] ${
                  i === index ? "w-5 bg-white" : "w-1.5 bg-white/45"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

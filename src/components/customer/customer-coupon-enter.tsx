"use client";

import { Ticket } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { normalizeCouponCode } from "@/lib/orders/coupons";
import type { Locale } from "@/lib/i18n/locales";

export function CustomerCouponEnter({
  locale,
  slug,
  placeholder,
}: {
  locale: Locale;
  slug: string;
  placeholder: string;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");

  return (
    <form
      className="mt-4 flex h-[3.25rem] items-center gap-3 rounded-[1.15rem] bg-white px-4 shadow-[0_1px_2px_color-mix(in_srgb,var(--menu-text)_8%,transparent)]"
      onSubmit={(event) => {
        event.preventDefault();
        const normalized = normalizeCouponCode(code);
        if (!normalized) {
          return;
        }
        router.push(`/${locale}/menu/${slug}?coupon=${encodeURIComponent(normalized)}`);
      }}
    >
      <Ticket className="size-5 shrink-0 text-[var(--menu-text)]/40" aria-hidden="true" />
      <input
        value={code}
        onChange={(event) => setCode(event.target.value.toUpperCase())}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[var(--menu-text)] outline-none placeholder:text-[var(--menu-text)]/40"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
      />
    </form>
  );
}

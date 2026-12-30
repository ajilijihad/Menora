"use client";

import { useEffect, useState } from "react";

type Remaining = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

function remainingParts(endsAt: string, now: number): Remaining | null {
  const end = Date.parse(endsAt);
  if (!Number.isFinite(end)) return null;
  const diff = Math.max(0, end - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return {
    days: String(days),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export function CustomerCouponExpiry({
  endsAt,
  label,
  dayShort,
  hourShort,
  minShort,
  secShort,
}: {
  endsAt: string;
  label: string;
  dayShort: string;
  hourShort: string;
  minShort: string;
  secShort: string;
}) {
  const [parts, setParts] = useState<Remaining | null>(null);

  useEffect(() => {
    function tick() {
      setParts(remainingParts(endsAt, Date.now()));
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  if (!parts) {
    return null;
  }

  const units = [
    { value: parts.days, suffix: dayShort },
    { value: parts.hours, suffix: hourShort },
    { value: parts.minutes, suffix: minShort },
    { value: parts.seconds, suffix: secShort },
  ];

  return (
    <p className="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-[var(--menu-text)]/55">
      <span>{label}</span>
      {units.map((unit) => (
        <span key={unit.suffix} className="inline-flex items-center gap-0.5">
          <span className="grid min-w-5 place-items-center rounded-[4px] bg-[#ef4444] px-1 py-0.5 text-[10px] font-bold leading-none text-white">
            {unit.value}
          </span>
          <span>{unit.suffix}</span>
        </span>
      ))}
    </p>
  );
}

type SparklineProps = {
  values: number[];
  color: string;
  /** Stretch across the card (used by hero cards). */
  wide?: boolean;
};

export function Sparkline({ values, color, wide = false }: SparklineProps) {
  if (values.length < 2 || values.every((value) => value === 0)) {
    return null;
  }

  const min = Math.min(0, ...values);
  const peak = Math.max(0, ...values);
  const max = min === 0 ? Math.max(peak, 1) : peak;
  const span = max - min || 1;
  const step = 72 / (values.length - 1);
  const points = values
    .map((value, index) => `${index * step},${28 - ((value - min) / span) * 24}`)
    .join(" ");

  return (
    <svg
      viewBox="0 0 72 32"
      preserveAspectRatio={wide ? "none" : undefined}
      className={wide ? "mt-4 h-16 w-full" : "mt-3 h-8 w-16"}
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect={wide ? "non-scaling-stroke" : undefined}
        points={points}
      />
    </svg>
  );
}

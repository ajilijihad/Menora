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

  const max = Math.max(...values, 1);
  const step = 72 / (values.length - 1);
  const points = values
    .map((value, index) => `${index * step},${28 - (value / max) * 24}`)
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

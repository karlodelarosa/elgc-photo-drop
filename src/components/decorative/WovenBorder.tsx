interface WovenBorderProps {
  className?: string;
  flip?: boolean;
}

/**
 * A thin, tiling zigzag band inspired by inabel/banig weave patterns.
 * Meant as a subtle divider — not a full-bleed pattern fill.
 */
export function WovenBorder({ className = "", flip = false }: WovenBorderProps) {
  return (
    <svg
      viewBox="0 0 64 16"
      preserveAspectRatio="none"
      className={`h-3 w-full ${flip ? "-scale-y-100" : ""} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id="woven-border-pattern" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 8 L4 0 L8 8 L12 0 L16 8" fill="none" stroke="var(--color-terracotta-600)" strokeWidth="1.5" />
          <path d="M0 16 L4 8 L8 16 L12 8 L16 16" fill="none" stroke="var(--color-green-700)" strokeWidth="1.5" />
          <circle cx="8" cy="8" r="1.1" fill="var(--color-gold-600)" />
        </pattern>
      </defs>
      <rect width="64" height="16" fill="url(#woven-border-pattern)" />
    </svg>
  );
}

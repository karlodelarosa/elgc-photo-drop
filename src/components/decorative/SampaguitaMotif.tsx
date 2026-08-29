interface SampaguitaMotifProps {
  className?: string;
}

/** A small five-petal sampaguita blossom illustration used sparingly as an accent. */
export function SampaguitaMotif({ className = "" }: SampaguitaMotifProps) {
  const petals = Array.from({ length: 5 });
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
      <g transform="translate(30 30)">
        {petals.map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-14"
            rx="7.5"
            ry="14"
            fill="var(--color-paper)"
            stroke="var(--color-green-700)"
            strokeWidth="1"
            transform={`rotate(${(360 / petals.length) * i})`}
          />
        ))}
        <circle r="5.5" fill="var(--color-gold-500)" />
      </g>
    </svg>
  );
}

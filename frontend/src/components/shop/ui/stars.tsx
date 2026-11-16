import { cn } from "@/utils";

type StarsProps = {
  /** Ocjena 0–5 (može i pola, npr. 4.5). */
  value: number;
  size?: number;
  className?: string;
};

const STAR = "M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6Z";

/** Pet zvjezdica; popunjeni dio se "odsijeca" procentom, pa radi i za 4.5. */
export function Stars({ value, size = 20, className }: StarsProps) {
  const percent = Math.max(0, Math.min(100, (value / 5) * 100));
  const row = (
    <span className="flex gap-1">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
          <path d={STAR} fill="currentColor" />
        </svg>
      ))}
    </span>
  );

  return (
    <span
      role="img"
      aria-label={`Ocjena ${value.toLocaleString("sr-Latn")} od 5`}
      className={cn("relative inline-flex", className)}
    >
      <span className="text-shop-line">{row}</span>
      <span
        className="absolute inset-0 overflow-hidden text-persimmon"
        style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
      >
        {row}
      </span>
    </span>
  );
}

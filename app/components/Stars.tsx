import { Star } from "lucide-react";

/**
 * Read-only star rating. Supports fractions (e.g. 4.6) by partially filling a star.
 * Screen readers hear "Rated 4.6 out of 5". `showValue` also prints "4.5 out of 5" after the stars.
 */
export default function Stars({
  rating,
  size = 16,
  className = "",
  emptyClassName = "text-zinc-300",
  showValue = false,
  valueClassName = "text-zinc-500",
}: {
  rating: number;
  size?: number;
  className?: string;
  emptyClassName?: string;
  showValue?: boolean;
  valueClassName?: string;
}) {
  const value = Number.isInteger(rating) ? String(rating) : rating.toFixed(1);
  const label = `Rated ${value} out of 5`;
  return (
    <span role="img" aria-label={label} className={`inline-flex items-center gap-0.5 ${className}`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
            <Star className={`absolute inset-0 ${emptyClassName}`} style={{ width: size, height: size }} />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className="fill-amber-400 text-amber-400" style={{ width: size, height: size }} />
              </span>
            )}
          </span>
        );
      })}
      {showValue && (
        <span aria-hidden className={`ml-1.5 text-xs font-semibold whitespace-nowrap tabular-nums ${valueClassName}`}>
          {value} out of 5
        </span>
      )}
    </span>
  );
}

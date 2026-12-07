import { ArrowDown } from "lucide-react";
import type { RatingSummary as Summary } from "@/lib/types";
import Stars from "./Stars";

/** Average rating, review count and a 5→1 star breakdown. Shown under the payment slip. */
export default function RatingSummary({ summary, href = "#reviews" }: { summary: Summary; href?: string }) {
  const { average, count, counts } = summary;
  return (
    <div className="bg-white p-6 lg:rounded-b-2xl lg:p-7 lg:shadow-xl">
      <p className="text-xs font-semibold tracking-wider text-[#2e7d4f] uppercase">Student reviews</p>
      <div className="mt-2 flex items-center gap-3">
        <span className="text-4xl font-bold tracking-tight text-[#0f1d3d]">
          {average.toFixed(1)}
          <span className="ml-1 text-sm font-medium text-[#4a5b75]">/ 5</span>
        </span>
        <span>
          <Stars rating={average} size={18} />
          <span className="block text-xs text-[#4a5b75]">
            {count} review{count === 1 ? "" : "s"}
          </span>
        </span>
      </div>

      <ul className="mt-4 space-y-1.5" aria-label="Rating breakdown">
        {[5, 4, 3, 2, 1].map((stars) => {
          const n = counts[stars - 1];
          const pct = count ? Math.round((n / count) * 100) : 0;
          return (
            <li key={stars} className="flex items-center gap-2 text-xs text-[#4a5b75]">
              <span className="w-3 text-right tabular-nums">{stars}</span>
              <span aria-hidden className="text-amber-400">★</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e9eef5]">
                <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
              </span>
              <span className="w-8 text-right tabular-nums">{pct}%</span>
              <span className="sr-only">
                {n} review{n === 1 ? "" : "s"} with {stars} star{stars === 1 ? "" : "s"}
              </span>
            </li>
          );
        })}
      </ul>

      <a
        href={href}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-[#c9d3e0] px-5 py-2.5 text-sm font-semibold text-[#0f1d3d] transition hover:bg-[#e9eef5]"
      >
        Read all reviews <ArrowDown className="h-4 w-4" />
      </a>
    </div>
  );
}

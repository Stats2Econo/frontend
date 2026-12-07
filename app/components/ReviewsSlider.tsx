"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Quote } from "lucide-react";
import Avatar from "./ui/Avatar";
import Stars from "./Stars";

export interface SliderReview {
  id: string;
  body: string;
  name: string;
  title: string;
  rating: number | null;
  avatar: string | null;
  course: string | null;
}

/** Fewer cards than this would leave gaps in the loop, so short lists are repeated. */
const MIN_CARDS = 6;

/**
 * Horizontally sliding reviews. Auto-scrolls in a loop (paused on hover, on keyboard
 * focus, with the pause button, and for people who prefer reduced motion).
 */
export default function ReviewsSlider({ reviews }: { reviews: SliderReview[] }) {
  const [isPaused, setIsPaused] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (reviews.length === 0) return null;

  // One "lap" has at least MIN_CARDS cards; the track holds two identical laps so the
  // CSS animation (translateX 0 → -50%) loops seamlessly.
  const lap: SliderReview[] = [];
  while (lap.length < MIN_CARDS) lap.push(...reviews);
  const track = [...lap, ...lap];

  const nudge = (dir: "left" | "right") => {
    setIsPaused(true);
    scrollerRef.current?.scrollBy({ left: dir === "left" ? -380 : 380, behavior: "smooth" });
  };

  return (
    <div>
      <div
        ref={scrollerRef}
        className="mt-10 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onFocus={() => setIsPaused(true)}
      >
        <ul className={`animate-marquee animate-marquee-slow gap-6 px-6 ${isPaused ? "paused" : ""}`}>
          {track.map((review, idx) => {
            // The second lap is a visual copy: hide it from screen readers and keyboard.
            const isCopy = idx >= reviews.length;
            return (
              <li
                key={`${review.id}-${idx}`}
                aria-hidden={isCopy || undefined}
                className="flex w-[320px] shrink-0 flex-col rounded-2xl bg-white p-6 text-[#1a2b20] shadow-xl ring-1 ring-black/5 sm:w-[370px]"
              >
                <div className="flex items-center justify-between gap-3">
                  {review.rating ? (
                    <Stars rating={review.rating} size={16} />
                  ) : (
                    <Quote className="h-6 w-6 text-[#2d4a35]/40" aria-hidden />
                  )}
                  {review.course && (
                    <span className="truncate rounded-full bg-[#e8f3ec] px-2.5 py-0.5 text-[10px] font-semibold text-[#2d4a35]">
                      {review.course}
                    </span>
                  )}
                </div>

                <blockquote className="mt-4 line-clamp-6 flex-1 text-sm leading-relaxed text-zinc-700">
                  &ldquo;{review.body}&rdquo;
                </blockquote>

                <div className="mt-5 flex items-center gap-3 border-t border-zinc-100 pt-4">
                  <Avatar name={review.name} src={review.avatar} size={40} />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-zinc-900">{review.name}</div>
                    {review.title && <div className="truncate text-xs text-zinc-500">{review.title}</div>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl items-center justify-end gap-2.5 px-6">
        <button
          type="button"
          onClick={() => nudge("left")}
          aria-label="Previous reviews"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? "Play review slider" : "Pause review slider"}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15"
        >
          {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => nudge("right")}
          aria-label="Next reviews"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

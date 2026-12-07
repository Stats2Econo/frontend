"use client";

import { ArrowLeft, ArrowRight, Pause, Play, Quote } from "lucide-react";
import Avatar from "./ui/Avatar";
import Stars from "./Stars";
import { marqueeTrack, useMarquee } from "./useMarquee";

export interface SliderReview {
  id: string;
  body: string;
  name: string;
  title: string;
  rating: number | null;
  avatar: string | null;
  course: string | null;
}

/** Cards per lap, so the row is always wider than the screen (short lists are repeated). */
const MIN_CARDS = 8;

/**
 * Horizontally sliding reviews: auto-scrolls in an endless loop, can be dragged or
 * swiped, and has previous / pause / next buttons.
 */
export default function ReviewsSlider({ reviews }: { reviews: SliderReview[] }) {
  const { track, lapLength } = marqueeTrack(reviews, MIN_CARDS);
  const { trackRef, paused, togglePause, nudge, viewportProps } = useMarquee<HTMLUListElement>(lapLength, 30);

  if (reviews.length === 0) return null;

  return (
    <div>
      <div
        className="mt-8 cursor-grab touch-pan-y select-none overflow-hidden pb-4 active:cursor-grabbing"
        {...viewportProps}
      >
        <ul ref={trackRef} className="flex w-max gap-6 px-6 will-change-transform">
          {track.map((review, idx) => {
            // Repeats are visual copies: screen readers get each review once.
            const isCopy = idx >= reviews.length;
            return (
              <li
                key={`${review.id}-${idx}`}
                aria-hidden={isCopy || undefined}
                className="flex w-[320px] shrink-0 flex-col rounded-2xl bg-white p-5 text-[#1a2b20] shadow-xl ring-1 ring-black/5 sm:w-[400px]"
              >
                <div className="flex items-center justify-between gap-3">
                  {review.rating ? (
                    <Stars rating={review.rating} size={16} showValue />
                  ) : (
                    <Quote className="h-5 w-5 text-[#2d4a35]/40" aria-hidden />
                  )}
                  {review.course && (
                    <span className="truncate rounded-full bg-[#e8f3ec] px-2.5 py-0.5 text-[10px] font-semibold text-[#2d4a35]">
                      {review.course}
                    </span>
                  )}
                </div>

                <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-zinc-700">
                  &ldquo;{review.body}&rdquo;
                </blockquote>

                <div className="mt-4 flex items-center gap-3 border-t border-zinc-100 pt-3">
                  <Avatar name={review.name} src={review.avatar} size={36} />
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

      <div className="mx-auto mt-3 flex max-w-6xl items-center justify-end gap-2.5 px-6">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous reviews"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={togglePause}
          aria-label={paused ? "Play review slider" : "Pause review slider"}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15"
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next reviews"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

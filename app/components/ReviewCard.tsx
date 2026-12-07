import type { Review } from "@/lib/types";
import Avatar from "./ui/Avatar";
import Stars from "./Stars";

/** One review: stars, text, and the reviewer. Used on course pages. */
export default function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="flex h-full flex-col rounded-xl border border-[#c9d3e0] bg-white p-5">
      <Stars rating={review.rating} size={15} showValue valueClassName="text-[#4a5b75]" />
      <blockquote className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-[#0f1d3d]">
        {review.body}
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3 border-t border-zinc-100 pt-4">
        <Avatar name={review.reviewer_name} src={review.avatar_url} size={36} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-[#0f1d3d]">{review.reviewer_name}</span>
          {review.reviewer_title && (
            <span className="block truncate text-xs text-[#4a5b75]">{review.reviewer_title}</span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

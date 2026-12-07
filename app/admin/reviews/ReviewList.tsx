import Link from "next/link";
import { Globe } from "lucide-react";
import type { Review } from "@/lib/types";
import Stars from "@/app/components/Stars";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { deleteReview } from "../actions";

/** Admin list of reviews with edit and delete. `editHref` builds the edit link for a review. */
export default function ReviewList({
  reviews,
  editId,
  editHref,
  showCourse = true,
}: {
  reviews: Review[];
  editId?: string | null;
  editHref: (id: string) => string;
  showCourse?: boolean;
}) {
  if (reviews.length === 0) {
    return <div className="card px-5 py-12 text-center text-sm text-zinc-500">No reviews yet.</div>;
  }

  return (
    <ul className="card divide-y divide-zinc-100 overflow-hidden">
      {reviews.map((r) => (
        <li key={r.id} className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start ${r.id === editId ? "bg-brand-50/60" : ""}`}>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <Stars rating={r.rating} size={14} showValue />
              {showCourse &&
                (r.courses ? (
                  <span className="badge bg-brand-50 text-brand">{r.courses.title}</span>
                ) : (
                  <span className="badge bg-zinc-100 text-zinc-600">General</span>
                ))}
              {r.show_on_homepage && (
                <span className="badge gap-1 bg-leaf-50 text-green-800"><Globe className="h-3 w-3" />Homepage</span>
              )}
              {!r.is_published && <span className="badge bg-zinc-100 text-zinc-600">Hidden</span>}
            </div>
            <div className="mt-1.5 text-sm font-semibold text-ink">
              {r.reviewer_name}
              {r.reviewer_title && <span className="font-normal text-zinc-500"> · {r.reviewer_title}</span>}
            </div>
            <p className="mt-1 line-clamp-3 text-sm text-zinc-600">{r.body}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href={editHref(r.id)} className="btn-secondary btn-sm">Edit</Link>
            <form action={deleteReview}>
              <input type="hidden" name="id" value={r.id} />
              <SubmitButton className="btn-danger btn-sm" pendingText="…" confirmMessage="Delete this review?">
                Delete
              </SubmitButton>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { saveReview } from "../actions";
import type { Review } from "@/lib/types";
import SubmitButton from "@/app/components/ui/SubmitButton";
import FormMessage from "@/app/components/ui/FormMessage";
import { Toggle } from "../ui";

const RATINGS = [
  [5, "★★★★★  5 out of 5"],
  [4.5, "★★★★½  4.5 out of 5"],
  [4, "★★★★☆  4 out of 5"],
  [3.5, "★★★½☆  3.5 out of 5"],
  [3, "★★★☆☆  3 out of 5"],
  [2.5, "★★½☆☆  2.5 out of 5"],
  [2, "★★☆☆☆  2 out of 5"],
  [1.5, "★½☆☆☆  1.5 out of 5"],
  [1, "★☆☆☆☆  1 out of 5"],
] as const;

export default function ReviewForm({
  courses,
  review,
  fixedCourseId,
  returnTo = "/admin/reviews",
}: {
  courses: { id: string; title: string }[];
  review?: Review;
  fixedCourseId?: string;
  returnTo?: string;
}) {
  const [state, action] = useActionState(saveReview, undefined);

  // After a review is added, remount the form so its fields clear.
  const [formKey, setFormKey] = useState(0);
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    if (state?.ok && !review) setFormKey((k) => k + 1);
  }

  return (
    <form key={formKey} action={action} className="card space-y-4 p-5">
      {review && <input type="hidden" name="id" value={review.id} />}
      <input type="hidden" name="return_to" value={returnTo} />

      {fixedCourseId ? (
        <input type="hidden" name="course_id" value={fixedCourseId} />
      ) : (
        <label className="block">
          <span className="label">Course</span>
          <select name="course_id" defaultValue={review?.course_id ?? ""} className="input">
            <option value="">General review (homepage only)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </label>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Reviewer name *</span>
          <input name="reviewer_name" required maxLength={120} defaultValue={review?.reviewer_name} className="input" />
        </label>
        <label className="block">
          <span className="label">Role / institution</span>
          <input
            name="reviewer_title"
            maxLength={200}
            defaultValue={review?.reviewer_title}
            className="input"
            placeholder="e.g. PhD Scholar, JNU"
          />
        </label>
      </div>

      <label className="block">
        <span className="label">Rating *</span>
        <select name="rating" defaultValue={review?.rating ?? 5} className="input">
          {RATINGS.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="label">Review *</span>
        <textarea name="body" required rows={5} maxLength={4000} defaultValue={review?.body} className="input" />
      </label>

      <div className="grid grid-cols-3 gap-3">
        <label className="col-span-2 block">
          <span className="label">Photo (optional)</span>
          <input
            name="avatar_url"
            defaultValue={review?.avatar_url ?? ""}
            className="input"
            placeholder="https://… or /testimonials/name.jpg"
          />
        </label>
        <label className="block">
          <span className="label">Order</span>
          <input name="sort_order" type="number" defaultValue={review?.sort_order ?? 0} className="input" />
        </label>
      </div>

      <div className="space-y-3">
        <Toggle name="is_published" label="Published" hint="Visible on the website" defaultChecked={review?.is_published ?? true} />
        <Toggle
          name="show_on_homepage"
          label="Show on homepage"
          hint="Also appears in the sliding reviews on the homepage"
          defaultChecked={review?.show_on_homepage}
        />
      </div>

      <FormMessage state={state} />

      <div className="flex justify-end gap-2">
        {review && <Link href={returnTo} className="btn-secondary">Cancel</Link>}
        <SubmitButton pendingText="Saving…">{review ? "Save review" : "Add review"}</SubmitButton>
      </div>
    </form>
  );
}

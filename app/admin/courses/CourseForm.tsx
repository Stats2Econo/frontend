"use client";

import { useActionState, useState } from "react";
import { saveCourse } from "../actions";
import { slugify } from "@/lib/format";
import type { Course } from "@/lib/types";
import SubmitButton from "@/app/components/ui/SubmitButton";
import FormMessage from "@/app/components/ui/FormMessage";
import { Toggle } from "../ui";
import CourseImageField from "./CourseImageField";
import LectureProgrammeEditor from "./LectureProgrammeEditor";

export default function CourseForm({ course }: { course?: Course }) {
  const [state, action] = useActionState(saveCourse, undefined);
  const [title, setTitle] = useState(course?.title ?? "");
  const [slug, setSlug] = useState(course?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(course));

  return (
    <form action={action} className="space-y-6">
      {course && <input type="hidden" name="id" value={course.id} />}

      <div className="card space-y-5 p-6">
        <h2 className="text-sm font-semibold text-ink">Basics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="label">Title *</span>
            <input
              name="title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className="input"
            />
          </label>
          <label className="block">
            <span className="label">URL slug *</span>
            <div className="mt-1 flex rounded-md border border-zinc-300 focus-within:border-brand">
              <span className="flex items-center border-r border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-500">/courses/</span>
              <input
                name="slug"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="w-full rounded-r-md px-3 py-2 text-sm focus:outline-none"
              />
            </div>
          </label>
          <label className="block">
            <span className="label">Price (₹) *</span>
            <input name="price_inr" type="number" min={0} step={1} required defaultValue={course?.price_inr ?? 0} className="input" />
            <span className="mt-1 block text-xs text-zinc-500">Use 0 for a free course.</span>
          </label>
          <label className="block">
            <span className="label">Price (US$)</span>
            <input
              name="price_usd"
              type="number"
              min={0}
              step={0.01}
              defaultValue={course?.price_usd ?? ""}
              className="input"
            />
            <span className="mt-1 block text-xs text-zinc-500">
              Shown to visitors outside India. Leave blank to show the rupee price to everyone.
            </span>
          </label>
          <label className="block sm:col-span-2">
            <span className="label">Short description</span>
            <textarea name="short_description" rows={2} defaultValue={course?.short_description} className="input" placeholder="Shown on course cards" />
          </label>
          <label className="block sm:col-span-2">
            <span className="label">Course overview</span>
            <textarea name="overview" rows={6} defaultValue={course?.overview} className="input" placeholder="Detailed description shown on the course page" />
          </label>
        </div>
      </div>

      <div className="card space-y-5 p-6">
        <div>
          <h2 className="text-sm font-semibold text-ink">Course image</h2>
          <p className="mt-1 text-xs text-zinc-500">Shown on course cards, the homepage and the course page.</p>
        </div>
        {course ? (
          <CourseImageField course={course} />
        ) : (
          <p className="text-xs text-zinc-500">You can upload an image after creating the course. Until then the default illustration is used.</p>
        )}
      </div>

      <div className="card space-y-5 p-6">
        <div>
          <h2 className="text-sm font-semibold text-ink">Lecture programme</h2>
          <p className="mt-1 text-xs text-zinc-500">One point per week or module, each with optional sub-points. Hidden on the course page when empty.</p>
        </div>
        <LectureProgrammeEditor initial={course?.syllabus ?? []} />
      </div>

      <div className="card space-y-5 p-6">
        <div>
          <h2 className="text-sm font-semibold text-ink">Course page details</h2>
          <p className="mt-1 text-xs text-zinc-500">Any section left empty is hidden on the course page.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="label">Prerequisites</span>
            <textarea name="prerequisites" rows={3} defaultValue={course?.prerequisites} className="input" placeholder="What students should know before joining" />
          </label>
          <label className="block">
            <span className="label">Key outcomes</span>
            <textarea name="key_outcomes" rows={5} defaultValue={course?.key_outcomes.join("\n")} className="input" placeholder="One outcome per line" />
          </label>
          <label className="block">
            <span className="label">Desired skills</span>
            <textarea name="desired_skills" rows={5} defaultValue={course?.desired_skills.join("\n")} className="input" placeholder="One skill per line" />
          </label>
          <label className="block">
            <span className="label">Assessment (short)</span>
            <input name="assessment_short" defaultValue={course?.assessment_short} placeholder="Online coursework" className="input" />
            <span className="mt-1 block text-xs text-zinc-500">Shown on the payment slip.</span>
          </label>
          <label className="block sm:col-span-2">
            <span className="label">Assessment</span>
            <textarea name="assessment" rows={3} defaultValue={course?.assessment} className="input" placeholder="How students are assessed" />
          </label>
        </div>
      </div>

      <div className="card space-y-5 p-6">
        <h2 className="text-sm font-semibold text-ink">Schedule &amp; details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Software</span>
            <input name="software" defaultValue={course?.software} placeholder="STATA & R" className="input" />
          </label>
          <label className="block">
            <span className="label">Mode</span>
            <input name="mode" defaultValue={course?.mode ?? "Live Online"} className="input" />
          </label>
          <label className="block">
            <span className="label">Schedule</span>
            <input name="schedule" defaultValue={course?.schedule} placeholder="Mon to Thu, 7:00 – 8:30 PM IST" className="input" />
          </label>
          <label className="block">
            <span className="label">Duration</span>
            <input name="duration" defaultValue={course?.duration} placeholder="16 weeks" className="input" />
          </label>
          <label className="block">
            <span className="label">Language</span>
            <input name="language" defaultValue={course?.language ?? "English"} placeholder="English" className="input" />
          </label>
          <label className="block">
            <span className="label">Skill level</span>
            <select name="skill_level" defaultValue={course?.skill_level ?? ""} className="input">
              <option value="">Not shown</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>All levels</option>
            </select>
          </label>
          <label className="block">
            <span className="label">Start date</span>
            <input name="start_date" type="date" defaultValue={course?.start_date ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label">End date</span>
            <input name="end_date" type="date" defaultValue={course?.end_date ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label">Brochure / PDF link</span>
            <input name="brochure_url" type="url" defaultValue={course?.brochure_url ?? ""} placeholder="https://" className="input" />
          </label>
          <label className="block">
            <span className="label">Display order</span>
            <input name="sort_order" type="number" defaultValue={course?.sort_order ?? 0} className="input" />
            <span className="mt-1 block text-xs text-zinc-500">Lower numbers appear first.</span>
          </label>
        </div>
      </div>

      <div className="card grid grid-cols-1 gap-5 p-6 sm:grid-cols-3">
        <Toggle name="is_published" label="Published" hint="Visible on the website" defaultChecked={course?.is_published ?? false} />
        <Toggle name="enrollment_open" label="Enrollment open" hint="Students can register & pay" defaultChecked={course?.enrollment_open ?? true} />
        <Toggle name="is_featured" label="Current course" hint="Highlighted on the homepage" defaultChecked={course?.is_featured ?? false} />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-4">
        <div className="flex-1"><FormMessage state={state} /></div>
        <SubmitButton>{course ? "Save changes" : "Create course"}</SubmitButton>
      </div>
    </form>
  );
}

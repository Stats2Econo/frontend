import type { Metadata } from "next";
import Link from "next/link";
import { query } from "@/lib/db";
import { summarize } from "@/lib/reviews";
import type { Review } from "@/lib/types";
import Stars from "@/app/components/Stars";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";
import { PageHeader } from "../ui";

export const metadata: Metadata = { title: "Reviews" };

const FILTERS = [
  ["all", "All"],
  ["homepage", "On homepage"],
  ["general", "General"],
  ["hidden", "Hidden"],
] as const;

export default async function AdminReviewsPage(props: PageProps<"/admin/reviews">) {
  const searchParams = await props.searchParams;
  const editId = typeof searchParams.edit === "string" ? searchParams.edit : null;
  const filter = typeof searchParams.filter === "string" ? searchParams.filter : "all";

  const where =
    filter === "homepage" ? "where r.show_on_homepage"
    : filter === "general" ? "where r.course_id is null"
    : filter === "hidden" ? "where not r.is_published"
    : "";

  const [reviews, courses] = await Promise.all([
    query<Review>(
      `select r.*, case when c.id is null then null
                        else json_build_object('title', c.title, 'slug', c.slug) end as courses
         from reviews r left join courses c on c.id = r.course_id
         ${where}
        order by r.created_at desc`,
    ),
    query<{ id: string; title: string }>("select id, title from courses order by sort_order"),
  ]);
  const editing = editId ? reviews.find((r) => r.id === editId) : undefined;
  const summary = summarize(reviews.filter((r) => r.is_published));
  const qs = (params: Record<string, string>) => {
    const sp = new URLSearchParams({ ...(filter !== "all" ? { filter } : {}), ...params });
    return `/admin/reviews${sp.size ? `?${sp}` : ""}`;
  };

  return (
    <div>
      <PageHeader
        title="Reviews"
        description="Star ratings and reviews shown on course pages and in the homepage slider. Course reviews can also be managed from each course's Reviews tab."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md bg-zinc-100 p-1 text-xs font-medium">
          {FILTERS.map(([key, label]) => (
            <Link
              key={key}
              href={key === "all" ? "/admin/reviews" : `/admin/reviews?filter=${key}`}
              className={`rounded px-3 py-1.5 ${filter === key ? "bg-white text-brand shadow-xs" : "text-zinc-600 hover:text-zinc-900"}`}
            >
              {label}
            </Link>
          ))}
        </div>
        {summary.count > 0 && (
          <div className="flex items-center gap-2 text-sm text-zinc-600">
            <Stars rating={summary.average} size={14} />
            <span className="font-semibold text-ink">{summary.average.toFixed(1)}</span>
            <span>from {summary.count} published review{summary.count === 1 ? "" : "s"}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_420px]">
        <section>
          <ReviewList reviews={reviews} editId={editId} editHref={(id) => qs({ edit: id })} />
        </section>
        <section>
          <h2 className="mb-3 text-sm font-semibold text-ink">{editing ? "Edit review" : "New review"}</h2>
          <ReviewForm key={editing?.id ?? "new"} courses={courses} review={editing} returnTo={qs({})} />
        </section>
      </div>
    </div>
  );
}

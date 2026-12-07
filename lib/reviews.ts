import "server-only";
import { dbReady, query } from "@/lib/db";
import type { RatingSummary, Review } from "@/lib/types";

const WITH_COURSE = `
  r.*,
  case when c.id is null then null else json_build_object('title', c.title, 'slug', c.slug) end as courses`;

/** Published reviews of one course, in display order. */
export async function getCourseReviews(courseId: string): Promise<Review[]> {
  if (!(await dbReady())) return [];
  return query<Review>(
    `select * from reviews
      where course_id = $1 and is_published
      order by sort_order asc, created_at desc`,
    [courseId],
  );
}

/** Published reviews chosen for the homepage slider. */
export async function getHomepageReviews(limit = 20): Promise<Review[]> {
  if (!(await dbReady())) return [];
  return query<Review>(
    `select ${WITH_COURSE}
       from reviews r left join courses c on c.id = r.course_id
      where r.is_published and r.show_on_homepage
        and (c.id is null or c.is_published)
      order by r.sort_order asc, r.created_at desc
      limit $1`,
    [limit],
  );
}

export function summarize(reviews: Pick<Review, "rating">[]): RatingSummary {
  const counts: RatingSummary["counts"] = [0, 0, 0, 0, 0];
  // Half stars count towards the whole star below them (4.5 → the "4" bar).
  for (const r of reviews) counts[Math.min(5, Math.max(1, Math.floor(r.rating))) - 1]++;
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  return { average, count, counts };
}

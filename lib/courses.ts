import "server-only";
import { getProfile } from "@/lib/auth";
import { dbReady, query, queryOne } from "@/lib/db";
import type { Announcement, Course } from "@/lib/types";

/** Announcement columns plus the linked course as `courses: { title, slug } | null`. */
export const ANNOUNCEMENT_WITH_COURSE = `
  a.*,
  case when c.id is null then null else json_build_object('title', c.title, 'slug', c.slug) end as courses`;

export async function getPublishedCourses(): Promise<Course[]> {
  if (!(await dbReady())) return [];
  return query<Course>(
    "select * from courses where is_published order by sort_order asc, created_at desc",
  );
}

/** A course by slug. Drafts are only returned to admins. */
export async function getCourseBySlug(slug: string): Promise<Course | null> {
  if (!(await dbReady())) return null;
  const course = await queryOne<Course>("select * from courses where slug = $1", [slug]);
  if (!course || course.is_published) return course;
  const profile = await getProfile();
  return profile?.role === "admin" ? course : null;
}

export async function getHomepageAnnouncements(): Promise<Announcement[]> {
  if (!(await dbReady())) return [];
  return query<Announcement>(
    `select ${ANNOUNCEMENT_WITH_COURSE}
       from announcements a left join courses c on c.id = a.course_id
      where a.show_on_homepage
      order by a.is_pinned desc, a.created_at desc
      limit 6`,
  );
}

/** Active enrollment status for the given user and course. */
export async function isUserEnrolled(userId: string, courseId: string) {
  const row = await queryOne<{ status: string }>(
    "select status from enrollments where user_id = $1 and course_id = $2",
    [userId, courseId],
  );
  return row?.status === "active";
}

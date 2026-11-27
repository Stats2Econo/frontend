import "server-only";
import { getProfile } from "@/lib/auth";
import { query } from "@/lib/db";
import { ANNOUNCEMENT_WITH_COURSE } from "@/lib/courses";
import type { Announcement, Course, Enrollment, Payment } from "@/lib/types";

export type EnrollmentWithCourse = Enrollment & { courses: Course | null };

export async function getMyEnrollments(userId: string): Promise<EnrollmentWithCourse[]> {
  return query<EnrollmentWithCourse>(
    `select e.*, to_json(c) as courses
       from enrollments e join courses c on c.id = e.course_id
      where e.user_id = $1 and e.status = 'active'
      order by e.created_at desc`,
    [userId],
  );
}

/** Announcements visible to the current student: global, homepage and their enrolled courses. Admins see all. */
export async function getMyAnnouncements(limit = 50): Promise<Announcement[]> {
  const profile = await getProfile();
  if (!profile) return [];
  return query<Announcement>(
    `select ${ANNOUNCEMENT_WITH_COURSE}
       from announcements a left join courses c on c.id = a.course_id
      where $1::boolean
         or a.show_on_homepage
         or a.course_id is null
         or exists (
              select 1 from enrollments e
               where e.course_id = a.course_id and e.user_id = $2 and e.status = 'active')
      order by a.is_pinned desc, a.created_at desc
      limit $3`,
    [profile.role === "admin", profile.id, limit],
  );
}

export async function getMyPayments(userId: string): Promise<Payment[]> {
  return query<Payment>("select * from payments where user_id = $1 order by created_at desc", [userId]);
}

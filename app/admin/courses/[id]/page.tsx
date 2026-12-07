import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText, Link2, PlayCircle, StickyNote } from "lucide-react";
import { query, queryOne } from "@/lib/db";
import { formatDate } from "@/lib/format";
import type { Announcement, Course, CourseContent, Enrollment, Profile, Review } from "@/lib/types";
import { summarize } from "@/lib/reviews";
import Stars from "@/app/components/Stars";
import SubmitButton from "@/app/components/ui/SubmitButton";
import AnnouncementList from "@/app/components/AnnouncementList";
import { deleteAnnouncement, deleteContent, deleteCourse, setEnrollmentStatus } from "../../actions";
import CourseForm from "../CourseForm";
import ContentForm from "./ContentForm";
import EnrollForm from "../../users/EnrollForm";
import AnnouncementForm from "../../announcements/AnnouncementForm";
import ReviewForm from "../../reviews/ReviewForm";
import ReviewList from "../../reviews/ReviewList";
import { EmptyRow, PageHeader, Table, Tabs, Td, Th } from "../../ui";

export const metadata: Metadata = { title: "Edit course" };

const contentIcons = { video: PlayCircle, file: FileText, link: Link2, note: StickyNote };

export default async function AdminCoursePage(props: PageProps<"/admin/courses/[id]">) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const tab = typeof searchParams.tab === "string" ? searchParams.tab : "details";
  const editId = typeof searchParams.edit === "string" ? searchParams.edit : null;

  const course = await queryOne<Course>("select * from courses where id::text = $1", [id]);
  if (!course) notFound();

  const base = `/admin/courses/${id}`;
  const tabs = [
    { key: "details", label: "Details", href: base },
    { key: "content", label: "Content", href: `${base}?tab=content` },
    { key: "students", label: "Students", href: `${base}?tab=students` },
    { key: "announcements", label: "Announcements", href: `${base}?tab=announcements` },
    { key: "reviews", label: "Reviews", href: `${base}?tab=reviews` },
  ];

  return (
    <div className="max-w-5xl">
      <Link href="/admin/courses" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-brand">
        <ArrowLeft className="h-3.5 w-3.5" /> Courses
      </Link>
      <PageHeader
        title={course.title}
        description={course.is_published ? "Published" : "Draft — not visible on the website"}
        action={
          <div className="flex gap-2">
            <Link href={`/dashboard/courses/${course.slug}`} className="btn-secondary btn-sm">
              Preview content
            </Link>
            {course.is_published && (
              <Link href={`/courses/${course.slug}`} target="_blank" className="btn-secondary btn-sm">
                View page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        }
      />

      {searchParams.created && (
        <div className="mb-6 rounded-lg border border-leaf/30 bg-leaf-50 px-4 py-3 text-sm text-green-900">
          Course created. Next, add study material in the <Link href={`${base}?tab=content`} className="font-medium underline">Content</Link> tab.
        </div>
      )}

      <Tabs tabs={tabs} active={tab} />

      {tab === "details" && (
        <>
          <CourseForm course={course} />
          <div className="mt-10 rounded-lg border border-red-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-red-800">Delete course</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Permanently removes the course, its content, uploaded files, announcements and enrollments.
              Payment records are kept. Consider unpublishing instead.
            </p>
            <form action={deleteCourse} className="mt-4">
              <input type="hidden" name="id" value={course.id} />
              <SubmitButton
                className="btn-danger"
                pendingText="Deleting…"
                confirmMessage={`Delete "${course.title}" permanently? This cannot be undone.`}
              >
                Delete course
              </SubmitButton>
            </form>
          </div>
        </>
      )}

      {tab === "content" && <ContentTab course={course} editId={editId} />}
      {tab === "students" && <StudentsTab course={course} />}
      {tab === "announcements" && <AnnouncementsTab course={course} />}
      {tab === "reviews" && <ReviewsTab course={course} editId={editId} />}
    </div>
  );
}

async function ContentTab({ course, editId }: { course: Course; editId: string | null }) {
  const items = await query<CourseContent>(
    "select * from course_content where course_id = $1 order by sort_order asc, created_at asc",
    [course.id],
  );
  const editing = editId ? items.find((i) => i.id === editId) : undefined;
  const nextOrder = items.length ? Math.max(...items.map((i) => i.sort_order)) + 10 : 10;

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_400px]">
      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">Course material ({items.length})</h2>
        <ul className="card divide-y divide-zinc-100">
          {items.map((item) => {
            const Icon = contentIcons[item.content_type];
            return (
              <li key={item.id} className={`flex items-start gap-3 p-4 ${item.id === editId ? "bg-brand-50/60" : ""}`}>
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-ink">{item.title}</span>
                    {!item.is_published && <span className="badge bg-zinc-100 text-zinc-600">Hidden</span>}
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-500">
                    {[item.section, item.content_type, `order ${item.sort_order}`].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link href={`/admin/courses/${course.id}?tab=content&edit=${item.id}`} className="btn-secondary btn-sm">
                    Edit
                  </Link>
                  <form action={deleteContent}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="course_id" value={course.id} />
                    <SubmitButton className="btn-danger btn-sm" pendingText="…" confirmMessage={`Delete "${item.title}"?`}>
                      Delete
                    </SubmitButton>
                  </form>
                </div>
              </li>
            );
          })}
          {items.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-zinc-500">
              No content yet. Add videos, files, links (e.g. Zoom / Google Meet) or notes.
            </li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">{editing ? "Edit item" : "Add item"}</h2>
        <ContentForm key={editing?.id ?? "new"} courseId={course.id} item={editing} nextOrder={nextOrder} />
      </section>
    </div>
  );
}

type EnrollmentRow = Enrollment & { profiles: Pick<Profile, "id" | "full_name" | "email" | "phone" | "institution"> | null };

async function StudentsTab({ course }: { course: Course }) {
  const rows = await query<EnrollmentRow>(
    `select e.*,
            json_build_object('id', p.id, 'full_name', p.full_name, 'email', p.email,
                              'phone', p.phone, 'institution', p.institution) as profiles
       from enrollments e join profiles p on p.id = e.user_id
      where e.course_id = $1
      order by e.created_at desc`,
    [course.id],
  );
  const active = rows.filter((r) => r.status === "active").length;

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-ink">Enroll a student manually</h2>
        <p className="mt-1 text-xs text-zinc-500">For offline payments or scholarships. The student must have signed in once.</p>
        <div className="mt-4">
          <EnrollForm courses={[{ id: course.id, title: course.title }]} fixedCourseId={course.id} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink">{active} active student{active === 1 ? "" : "s"}</h2>
        <Table>
          <thead>
            <tr><Th>Student</Th><Th>Phone</Th><Th>Institution</Th><Th>Source</Th><Th>Enrolled</Th><Th>Status</Th><Th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>
                  <Link href={`/admin/users/${r.user_id}`} className="font-medium text-brand hover:underline">
                    {r.profiles?.full_name ?? "—"}
                  </Link>
                  <div className="text-xs text-zinc-500">{r.profiles?.email}</div>
                </Td>
                <Td className="whitespace-nowrap text-zinc-600">{r.profiles?.phone ?? "—"}</Td>
                <Td className="text-zinc-600">{r.profiles?.institution ?? "—"}</Td>
                <Td className="text-zinc-600 capitalize">{r.source}</Td>
                <Td className="whitespace-nowrap text-zinc-500">{formatDate(r.created_at)}</Td>
                <Td>
                  {r.status === "active" ? (
                    <span className="badge bg-leaf-50 text-green-800">Active</span>
                  ) : (
                    <span className="badge bg-red-50 text-red-700">Revoked</span>
                  )}
                </Td>
                <Td className="text-right">
                  <form action={setEnrollmentStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value={r.status === "active" ? "revoked" : "active"} />
                    <SubmitButton
                      className={r.status === "active" ? "btn-danger btn-sm" : "btn-secondary btn-sm"}
                      pendingText="…"
                      confirmMessage={r.status === "active" ? "Revoke this student's access to the course?" : undefined}
                    >
                      {r.status === "active" ? "Revoke" : "Restore"}
                    </SubmitButton>
                  </form>
                </Td>
              </tr>
            ))}
            {rows.length === 0 && <EmptyRow colSpan={7}>No students enrolled yet.</EmptyRow>}
          </tbody>
        </Table>
      </div>
    </div>
  );
}

async function AnnouncementsTab({ course }: { course: Course }) {
  const announcements = await query<Announcement>(
    "select * from announcements where course_id = $1 order by created_at desc",
    [course.id],
  );

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_400px]">
      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">Announcements for this course</h2>
        <div className="card overflow-hidden">
          {announcements.length === 0 ? (
            <AnnouncementList announcements={[]} />
          ) : (
            <ul className="divide-y divide-zinc-100">
              {announcements.map((a) => (
                <li key={a.id} className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-ink">{a.title}</div>
                    <div className="mt-0.5 text-xs text-zinc-500">{formatDate(a.created_at)}{a.is_pinned ? " · Pinned" : ""}</div>
                    {a.body && <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{a.body}</p>}
                  </div>
                  <form action={deleteAnnouncement}>
                    <input type="hidden" name="id" value={a.id} />
                    <SubmitButton className="btn-danger btn-sm" pendingText="…" confirmMessage="Delete this announcement?">
                      Delete
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          To edit an announcement, use the <Link href="/admin/announcements" className="text-brand hover:underline">Announcements</Link> page.
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">New announcement</h2>
        <AnnouncementForm
          courses={[{ id: course.id, title: course.title }]}
          fixedCourseId={course.id}
          returnTo={`/admin/courses/${course.id}?tab=announcements`}
        />
      </section>
    </div>
  );
}

async function ReviewsTab({ course, editId }: { course: Course; editId: string | null }) {
  const reviews = await query<Review>(
    "select * from reviews where course_id = $1 order by sort_order asc, created_at desc",
    [course.id],
  );
  const editing = editId ? reviews.find((r) => r.id === editId) : undefined;
  const summary = summarize(reviews.filter((r) => r.is_published));
  const base = `/admin/courses/${course.id}?tab=reviews`;

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_400px]">
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">Reviews ({reviews.length})</h2>
          {summary.count > 0 && (
            <div className="flex items-center gap-2 text-sm text-zinc-600">
              <Stars rating={summary.average} size={14} />
              <span className="font-semibold text-ink">{summary.average.toFixed(1)}</span>
              <span>average shown on the course page</span>
            </div>
          )}
        </div>
        <ReviewList reviews={reviews} editId={editId} editHref={(id) => `${base}&edit=${id}`} showCourse={false} />
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">{editing ? "Edit review" : "Add review"}</h2>
        <ReviewForm
          key={editing?.id ?? "new"}
          courses={[{ id: course.id, title: course.title }]}
          fixedCourseId={course.id}
          review={editing}
          returnTo={base}
        />
      </section>
    </div>
  );
}

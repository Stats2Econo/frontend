"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { pgErrorCode, query, queryOne } from "@/lib/db";
import { removeFiles, removeFolder, removeFolderExcept } from "@/lib/storage";
import { slugify } from "@/lib/format";
import { courseImageFolder } from "@/lib/courseImage";
import type { ContentType, FormState, LectureTopic } from "@/lib/types";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const nullable = (fd: FormData, key: string) => str(fd, key) || null;
/** Newline-separated textarea → trimmed, non-empty lines (stored as text[]). */
const lines = (fd: FormData, key: string) =>
  str(fd, key).split("\n").map((l) => l.trim()).filter(Boolean);
const bool = (fd: FormData, key: string) => fd.get(key) === "on";
const int = (fd: FormData, key: string, fallback = 0) => {
  const n = Number.parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * The lecture programme editor posts JSON: [{ title, points: [] }, ...].
 * Returns cleaned topics, or an error message.
 */
function lectureProgramme(fd: FormData): LectureTopic[] | string {
  let raw: unknown;
  try {
    raw = JSON.parse(str(fd, "syllabus") || "[]");
  } catch {
    return "The lecture programme could not be read. Please reload the page and try again.";
  }
  if (!Array.isArray(raw)) return "The lecture programme could not be read.";

  const topics: LectureTopic[] = [];
  for (const item of raw) {
    const title = typeof item?.title === "string" ? item.title.trim() : "";
    const points = Array.isArray(item?.points)
      ? item.points.filter((p: unknown): p is string => typeof p === "string").map((p: string) => p.trim()).filter(Boolean)
      : [];
    if (!title && points.length === 0) continue; // blank row
    if (!title) return "Every lecture programme point needs a title (sub-points alone are not enough).";
    topics.push({ title, points });
  }
  return topics;
}

function dbError(error: unknown): FormState {
  if (pgErrorCode(error) === "23505") return { error: "That value is already in use (duplicate)." };
  return { error: error instanceof Error ? error.message : "Database error." };
}

/** `insert … returning id` from an object of column values (keys are fixed in code, never user input). */
function insertSql(table: string, row: Record<string, unknown>) {
  const cols = Object.keys(row);
  return {
    text: `insert into ${table} (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
    values: Object.values(row),
  };
}

/** `update … where id = $1` from an object of column values. */
function updateSql(table: string, id: string, row: Record<string, unknown>) {
  const cols = Object.keys(row);
  return {
    text: `update ${table} set ${cols.map((c, i) => `${c} = $${i + 2}`).join(", ")} where id = $1`,
    values: [id, ...Object.values(row)],
  };
}

function revalidateCourses(slug?: string) {
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/courses/${slug}`);
}

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------
export async function saveCourse(_prev: FormState | undefined, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id");

  const title = str(fd, "title");
  const slug = slugify(str(fd, "slug") || title);
  if (!title) return { error: "Title is required." };
  if (!slug) return { error: "Slug is required." };

  const price = int(fd, "price_inr", -1);
  if (price < 0) return { error: "Price must be 0 or more." };

  // USD price: blank or 0 means no USD price (stored as null; the database rejects 0).
  const usdRaw = str(fd, "price_usd");
  let priceUsd: number | null = null;
  if (usdRaw) {
    const parsed = /^\d+(\.\d+)?$/.test(usdRaw) ? Number(usdRaw) : Number.NaN;
    if (!Number.isFinite(parsed) || parsed >= 1e8) return { error: "US$ price must be a valid amount, 0 or more." };
    const rounded = Math.round(parsed * 100) / 100;
    priceUsd = rounded > 0 ? rounded : null;
  }

  const syllabus = lectureProgramme(fd);
  if (typeof syllabus === "string") return { error: syllabus };

  const course = {
    title,
    slug,
    short_description: str(fd, "short_description"),
    overview: str(fd, "overview"),
    software: str(fd, "software"),
    mode: str(fd, "mode") || "Live Online",
    schedule: str(fd, "schedule"),
    duration: str(fd, "duration"),
    language: str(fd, "language") || "English",
    skill_level: str(fd, "skill_level"),
    start_date: nullable(fd, "start_date"),
    end_date: nullable(fd, "end_date"),
    price_inr: price,
    price_usd: priceUsd,
    // pg would send a JS array as a Postgres array, so jsonb goes as a JSON string.
    syllabus: JSON.stringify(syllabus),
    prerequisites: str(fd, "prerequisites"),
    assessment_short: str(fd, "assessment_short"),
    assessment: str(fd, "assessment"),
    key_outcomes: lines(fd, "key_outcomes"),
    desired_skills: lines(fd, "desired_skills"),
    brochure_url: nullable(fd, "brochure_url"),
    is_published: bool(fd, "is_published"),
    is_featured: bool(fd, "is_featured"),
    enrollment_open: bool(fd, "enrollment_open"),
    sort_order: int(fd, "sort_order"),
  };

  if (id) {
    // Cover image: a path returned by the upload route for this course, or empty for the default.
    const imageFolder = courseImageFolder(id);
    const imagePath = nullable(fd, "image_path");
    const fileName = imagePath?.startsWith(`${imageFolder}/`) ? imagePath.slice(imageFolder.length + 1) : "";
    if (imagePath && (!fileName || fileName.includes("/") || fileName.startsWith("."))) {
      return { error: "Invalid image." };
    }

    try {
      const { text, values } = updateSql("courses", id, { ...course, image_path: imagePath });
      await query(text, values);
    } catch (err) {
      return dbError(err);
    }
    // Drop replaced or removed images, and uploads that were never saved.
    await removeFolderExcept(imageFolder, imagePath);
    revalidateCourses(slug);
    revalidatePath(`/admin/courses/${id}`);
    return { ok: true, message: "Course saved." };
  }

  let newId: string;
  try {
    const { text, values } = insertSql("courses", course);
    newId = (await queryOne<{ id: string }>(text, values))!.id;
  } catch (err) {
    return dbError(err);
  }
  revalidateCourses(slug);
  redirect(`/admin/courses/${newId}?created=1`);
}

export async function deleteCourse(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (!id) throw new Error("Missing course id.");

  await query("delete from courses where id = $1", [id]);
  // Remove the course's uploaded files.
  await removeFolder(id);
  revalidateCourses();
  redirect("/admin/courses");
}

// ---------------------------------------------------------------------------
// Course content
// ---------------------------------------------------------------------------
export async function saveContent(_prev: FormState | undefined, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id");
  const courseId = str(fd, "course_id");
  const contentType = str(fd, "content_type") as ContentType;

  const item = {
    course_id: courseId,
    section: str(fd, "section"),
    title: str(fd, "title"),
    description: str(fd, "description"),
    content_type: contentType,
    url: nullable(fd, "url"),
    file_path: nullable(fd, "file_path"),
    body: nullable(fd, "body"),
    sort_order: int(fd, "sort_order"),
    is_published: bool(fd, "is_published"),
  };

  if (!item.title) return { error: "Title is required." };
  if ((contentType === "video" || contentType === "link") && !item.url) {
    return { error: "Please add a URL." };
  }
  if (contentType === "file" && !item.file_path) return { error: "Please upload a file." };
  if (contentType === "note" && !item.body) return { error: "Please write the note." };
  if (item.file_path && !item.file_path.startsWith(`${courseId}/`)) return { error: "Invalid file." };

  try {
    const { text, values } = id ? updateSql("course_content", id, item) : insertSql("course_content", item);
    await query(text, values);
  } catch (err) {
    return dbError(err);
  }

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath("/dashboard", "layout");
  if (id) redirect(`/admin/courses/${courseId}?tab=content`);
  return { ok: true, message: "Content added." };
}

export async function deleteContent(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const courseId = str(fd, "course_id");

  const row = await queryOne<{ file_path: string | null }>(
    "delete from course_content where id = $1 returning file_path",
    [id],
  );
  if (row?.file_path) await removeFiles([row.file_path]);

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath("/dashboard", "layout");
}

// ---------------------------------------------------------------------------
// Announcements
// ---------------------------------------------------------------------------
export async function saveAnnouncement(_prev: FormState | undefined, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const returnTo = str(fd, "return_to") || "/admin/announcements";

  const announcement = {
    title: str(fd, "title"),
    body: str(fd, "body"),
    course_id: nullable(fd, "course_id"),
    is_pinned: bool(fd, "is_pinned"),
    show_on_homepage: bool(fd, "show_on_homepage"),
  };
  if (!announcement.title) return { error: "Title is required." };

  try {
    const { text, values } = id
      ? updateSql("announcements", id, announcement)
      : insertSql("announcements", { ...announcement, created_by: admin.id });
    await query(text, values);
  } catch (err) {
    return dbError(err);
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  if (id) redirect(returnTo);
  return { ok: true, message: "Announcement published." };
}

export async function deleteAnnouncement(fd: FormData) {
  await requireAdmin();
  await query("delete from announcements where id = $1", [str(fd, "id")]);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function saveReview(_prev: FormState | undefined, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id");
  const returnTo = str(fd, "return_to") || "/admin/reviews";

  const review = {
    course_id: nullable(fd, "course_id"),
    reviewer_name: str(fd, "reviewer_name").slice(0, 120),
    reviewer_title: str(fd, "reviewer_title").slice(0, 200),
    avatar_url: nullable(fd, "avatar_url"),
    rating: Number.parseFloat(str(fd, "rating")),
    body: str(fd, "body").slice(0, 4000),
    is_published: bool(fd, "is_published"),
    show_on_homepage: bool(fd, "show_on_homepage"),
    sort_order: int(fd, "sort_order"),
  };

  if (!review.reviewer_name) return { error: "Reviewer name is required." };
  if (!review.body) return { error: "Review text is required." };
  if (!(review.rating >= 1 && review.rating <= 5) || !Number.isInteger(review.rating * 2)) {
    return { error: "Choose a rating from 1 to 5 stars (half stars allowed)." };
  }
  if (review.avatar_url && !/^(https:\/\/|\/)/.test(review.avatar_url)) {
    return { error: "Photo must be an https:// link or a path like /testimonials/name.jpg." };
  }
  if (!review.course_id && !review.show_on_homepage) {
    return { error: "A general review (no course) is only shown on the homepage, so tick “Show on homepage”." };
  }

  try {
    const { text, values } = id ? updateSql("reviews", id, review) : insertSql("reviews", review);
    await query(text, values);
  } catch (err) {
    return dbError(err);
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  if (id) redirect(returnTo);
  return { ok: true, message: "Review added." };
}

export async function deleteReview(fd: FormData) {
  await requireAdmin();
  await query("delete from reviews where id = $1", [str(fd, "id")]);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

// ---------------------------------------------------------------------------
// Enrollments & users
// ---------------------------------------------------------------------------
export async function enrollStudent(_prev: FormState | undefined, fd: FormData): Promise<FormState> {
  await requireAdmin();

  let userId = str(fd, "user_id");
  const email = str(fd, "email").toLowerCase();
  const courseId = str(fd, "course_id");
  if (!courseId) return { error: "Choose a course." };

  if (!userId) {
    if (!email) return { error: "Enter the student's email." };
    const data = await queryOne<{ id: string }>("select id from profiles where lower(email) = $1 limit 1", [email]);
    if (!data) return { error: "No registered user with that email. Ask them to sign in with Google first." };
    userId = data.id;
  }

  try {
    await query(
      `insert into enrollments (user_id, course_id, status, source)
       values ($1, $2, 'active', 'manual')
       on conflict (user_id, course_id) do update set status = 'active', source = 'manual'`,
      [userId, courseId],
    );
  } catch (err) {
    return dbError(err);
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Student enrolled." };
}

export async function setEnrollmentStatus(fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status") === "active" ? "active" : "revoked";
  await query("update enrollments set status = $2 where id = $1", [str(fd, "id"), status]);
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");
}

export async function setUserRole(fd: FormData) {
  const admin = await requireAdmin();
  const userId = str(fd, "user_id");
  if (userId === admin.id) return; // never demote yourself
  const role = str(fd, "role") === "admin" ? "admin" : "student";
  await query("update profiles set role = $2 where id = $1", [userId, role]);
  revalidatePath(`/admin/users/${userId}`);
  revalidatePath("/admin/users");
}

// ---------------------------------------------------------------------------
// Contact messages
// ---------------------------------------------------------------------------
export async function setMessageRead(fd: FormData) {
  await requireAdmin();
  await query("update contact_messages set is_read = $2 where id = $1", [str(fd, "id"), str(fd, "is_read") === "true"]);
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await query("delete from contact_messages where id = $1", [str(fd, "id")]);
  revalidatePath("/admin", "layout");
}

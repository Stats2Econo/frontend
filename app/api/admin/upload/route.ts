import { NextResponse, type NextRequest } from "next/server";
import { getProfile } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { MAX_FILE_BYTES, saveFile } from "@/lib/storage";
import { COURSE_IMAGE_TYPES, MAX_IMAGE_BYTES, courseImageFolder } from "@/lib/courseImage";

/**
 * Admin upload of a course file. Body: multipart form with `courseId` and `file`.
 * With `kind=image` the file is a course cover image: it must be JPG/PNG/WebP/AVIF
 * and is stored in the course's cover folder.
 */
export async function POST(request: NextRequest) {
  const profile = await getProfile();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const courseId = form?.get("courseId");
  const file = form?.get("file");
  if (typeof courseId !== "string" || !(file instanceof File)) {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  const isImage = form?.get("kind") === "image";
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (isImage) {
    if (!(ext in COURSE_IMAGE_TYPES)) {
      return NextResponse.json({ error: "Use a JPG, PNG, WebP or AVIF image." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image is larger than 5 MB." }, { status: 413 });
    }
  } else if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "File is larger than 50 MB." }, { status: 413 });
  }

  const course = await queryOne<{ id: string }>("select id from courses where id::text = $1", [courseId]);
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });

  const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(0, 150) || "file";
  const folder = isImage ? courseImageFolder(course.id) : course.id;
  const path = `${folder}/${Date.now()}-${safeName}`;

  try {
    await saveFile(path, Buffer.from(await file.arrayBuffer()));
  } catch (err) {
    console.error("upload failed", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }

  return NextResponse.json({ path });
}

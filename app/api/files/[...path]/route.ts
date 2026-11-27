import { NextResponse, type NextRequest } from "next/server";
import { getProfile } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { openFile } from "@/lib/storage";

/**
 * Downloads a private course file. Allowed for admins and for students with an
 * active enrollment in the course that owns the file (the first path segment).
 */
export async function GET(_request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await ctx.params;
  const objectPath = segments.join("/");
  const courseId = segments[0];

  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  if (profile.role !== "admin") {
    const allowed = await queryOne(
      `select 1 from enrollments e
         join course_content cc on cc.course_id = e.course_id
        where e.user_id = $1 and e.status = 'active' and e.course_id::text = $2
          and cc.file_path = $3 and cc.is_published
        limit 1`,
      [profile.id, courseId, objectPath],
    );
    if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const file = await openFile(objectPath).catch(() => null);
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const fileName = segments[segments.length - 1].replace(/^\d+-/, "");
  return new NextResponse(file.stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import { NextResponse, type NextRequest } from "next/server";
import { queryOne } from "@/lib/db";
import { openFile } from "@/lib/storage";
import { COURSE_IMAGE_TYPES } from "@/lib/courseImage";

/**
 * Serves a course cover image publicly. Only paths that are currently some
 * course's `image_path` are served, so other course files stay private.
 */
export async function GET(_request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await ctx.params;
  const objectPath = segments.join("/");

  const contentType = COURSE_IMAGE_TYPES[objectPath.split(".").pop()?.toLowerCase() ?? ""];
  if (!contentType) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const course = await queryOne("select 1 from courses where image_path = $1 limit 1", [objectPath]);
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const file = await openFile(objectPath).catch(() => null);
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return new NextResponse(file.stream, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(file.size),
      // Each upload gets a new file name, so a path's bytes never change.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

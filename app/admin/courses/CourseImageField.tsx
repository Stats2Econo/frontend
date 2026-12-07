"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageUp, Loader2, RotateCcw } from "lucide-react";
import { getCourseImage } from "@/lib/format";
import type { Course } from "@/lib/types";

/**
 * Cover image picker. Uploads straight away and posts the stored path in a hidden
 * `image_path` field; it is only applied when the course form is saved.
 * Without an upload the course uses its default illustration.
 */
export default function CourseImageField({ course }: { course: Course }) {
  const [imagePath, setImagePath] = useState(course.image_path ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Local preview of a new upload; it is not served publicly until the form is saved.
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const preview = getCourseImage({ ...course, image_path: imagePath || null });
  const changed = imagePath !== (course.image_path ?? "");

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("courseId", course.id);
      body.set("kind", "image");
      body.set("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.path !== "string") throw new Error(data.error ?? "Upload failed.");
      setImagePath(data.path);
      setLocalPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(file);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <input type="hidden" name="image_path" value={imagePath} />

      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-[#13261b] sm:w-72">
        <Image
          src={changed && imagePath && localPreview ? localPreview : preview}
          alt="Course image preview"
          fill
          sizes="288px"
          className="object-cover"
        />
      </div>

      <div className="space-y-3 text-sm">
        <p className="text-xs text-zinc-500">
          {imagePath
            ? "This image is shown on course cards and the course page."
            : "No image uploaded: the default illustration is shown."}
          {" "}JPG, PNG, WebP or AVIF, up to 5 MB. A wide image (16:10) works best.
        </p>
        <div className="flex flex-wrap gap-2">
          <label className={`btn-secondary cursor-pointer ${uploading ? "pointer-events-none opacity-60" : ""}`}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
            {uploading ? "Uploading…" : imagePath ? "Replace image" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) upload(file);
              }}
            />
          </label>
          {imagePath && (
            <button type="button" onClick={() => setImagePath("")} className="btn-secondary">
              <RotateCcw className="h-4 w-4" /> Use default
            </button>
          )}
        </div>
        {changed && <p className="text-xs font-medium text-amber-700">Save changes to apply the new image.</p>}
        {error && <p className="text-xs text-red-700">{error}</p>}
      </div>
    </div>
  );
}

/** Course cover images: uploaded by admins, served publicly by /api/course-images/. */

/** Allowed extensions → Content-Type. SVG is deliberately excluded (it can carry scripts). */
export const COURSE_IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Storage folder for a course's cover image. */
export const courseImageFolder = (courseId: string) => `${courseId}/cover`;

/** Public URL of an uploaded cover image (file names are unique, so the URL never goes stale). */
export const courseImageUrl = (imagePath: string) => `/api/course-images/${imagePath}`;

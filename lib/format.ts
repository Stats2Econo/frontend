import { courseImageUrl } from "./courseImage";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPrice(rupees: number) {
  return rupees === 0 ? "Free" : inr.format(rupees);
}

export function formatUsd(dollars: number) {
  return usd.format(dollars);
}

/** Price for one visitor: free stays free, USD when a USD price is given, otherwise INR. */
export function formatPriceFor(rupees: number, dollars: number | null) {
  if (rupees === 0) return "Free";
  return dollars != null ? usd.format(dollars) : inr.format(rupees);
}

/** True for the time zones a browser in India reports. */
export function isIndianTimeZone(tz: string | null | undefined) {
  return tz === "Asia/Kolkata" || tz === "Asia/Calcutta";
}

/** Razorpay amounts are stored in the currency's minor unit (paise or cents). */
export function formatPaise(minor: number, currency = "INR") {
  return (currency === "USD" ? usd : inr).format(minor / 100);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Returns a YouTube embed URL for YouTube links, otherwise null. */
export function youtubeEmbedUrl(url: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    let id: string | null = null;
    if (u.hostname === "youtu.be") id = u.pathname.slice(1);
    else if (u.hostname.endsWith("youtube.com")) {
      id = u.searchParams.get("v") ?? u.pathname.match(/\/(?:embed|live|shorts)\/([^/?]+)/)?.[1] ?? null;
    }
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function initials(name: string | null | undefined, email?: string) {
  const source = name?.trim() || email || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Shown when a course has no uploaded image and no matching built-in illustration. */
export const DEFAULT_COURSE_IMAGE = "/courses/default.svg";

/**
 * Banner image for a course: the image the admin uploaded, otherwise a built-in
 * illustration from /public/courses/ matched on the course name, otherwise the default.
 */
export function getCourseImage(course: {
  id?: string;
  slug?: string;
  title: string;
  software?: string;
  image_path?: string | null;
}): string {
  if (course.image_path) return courseImageUrl(course.image_path);

  const key = `${course.id ?? ""} ${course.slug ?? ""} ${course.title}`.toLowerCase();
  const software = course.software?.toUpperCase() ?? "";

  if (key.includes("nsso") || key.includes("plfs") || key.includes("unit-level") || key.includes("survey")) {
    return "/courses/nsso-data.png";
  }
  if (key.includes("time series") || key.includes("time-series") || key.includes("forecasting") || key.includes("arima")) {
    return "/courses/time-series-r.png";
  }
  if (key.includes("panel") || key.includes("advanced econometric")) {
    return "/courses/panel-data.png";
  }
  if (key.includes("introduction") || key.includes("statistical analysis") || key.includes("scholar")) {
    return "/courses/intro-stats.png";
  }
  if (key.includes("microeconometrics") || key.includes("causal") || key.includes("applied") || /\bR\b/.test(software)) {
    return "/courses/microeconometrics-r.png";
  }
  if (key.includes("econometric") || software.includes("STATA")) {
    return "/courses/econometrics-stata.png";
  }
  return DEFAULT_COURSE_IMAGE;
}

import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { dbReady, queryOne } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import type { Profile } from "@/lib/types";

/** The logged-in user's profile for this request, or null. Deduplicated per request. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  if (!(await dbReady())) return null;
  const userId = await getSessionUserId();
  if (!userId) return null;
  return queryOne<Profile>("select * from profiles where id = $1", [userId]);
});

/** The logged-in user ({ id, email }), or null. */
export const getUser = cache(async () => {
  const profile = await getProfile();
  return profile ? { id: profile.id, email: profile.email } : null;
});

function loginUrl(next: string) {
  return `/login?next=${encodeURIComponent(next)}`;
}

/** Require a logged-in user with a completed profile. */
export async function requireProfile(next: string): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect(loginUrl(next));
  if (!profile.profile_completed) {
    redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  }
  return profile;
}

/** Require an admin. Non-admins are sent to their dashboard. */
export async function requireAdmin(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect(loginUrl("/admin"));
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}

/** Only allow same-site relative redirects. */
export function safeNext(value: string | null | undefined, fallback = "/dashboard") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}

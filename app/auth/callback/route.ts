import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { exchangeCode, OAUTH_COOKIE, type GoogleUser } from "@/lib/google";
import { createSession } from "@/lib/session";
import { appOrigin } from "@/lib/url";

/** Finds the profile for this Google account, linking or creating one as needed. */
async function upsertProfile(g: GoogleUser) {
  const email = g.email.toLowerCase();

  const existing = await queryOne<{ id: string; profile_completed: boolean }>(
    `update profiles
        set email = $2, avatar_url = coalesce($3, avatar_url)
      where google_sub = $1
      returning id, profile_completed`,
    [g.sub, email, g.picture ?? null],
  );
  if (existing) return existing;

  // A profile imported without a Google id (e.g. migrated data): link it by email.
  const linked = await queryOne<{ id: string; profile_completed: boolean }>(
    `update profiles
        set google_sub = $1, avatar_url = coalesce(avatar_url, $3)
      where id = (select id from profiles where google_sub is null and lower(email) = $2 limit 1)
      returning id, profile_completed`,
    [g.sub, email, g.picture ?? null],
  );
  if (linked) return linked;

  return (await queryOne<{ id: string; profile_completed: boolean }>(
    `insert into profiles (google_sub, email, full_name, avatar_url)
     values ($1, $2, $3, $4)
     on conflict (google_sub) do update set email = excluded.email
     returning id, profile_completed`,
    [g.sub, email, g.name ?? null, g.picture ?? null],
  ))!;
}

/** Google redirects here after sign-in. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = appOrigin(request);
  const fail = () => {
    const res = NextResponse.redirect(new URL("/login?error=auth", origin));
    res.cookies.delete({ name: OAUTH_COOKIE, path: "/auth" });
    return res;
  };

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  let saved: { state: string; codeVerifier: string; next: string } | null = null;
  try {
    saved = JSON.parse(request.cookies.get(OAUTH_COOKIE)?.value ?? "null");
  } catch {}

  if (!code || !state || !saved || saved.state !== state) return fail();

  try {
    const googleUser = await exchangeCode({ origin, code, codeVerifier: saved.codeVerifier });
    if (!googleUser.email || !googleUser.email_verified) return fail();

    const profile = await upsertProfile(googleUser);
    await createSession(profile.id);

    const next = safeNext(saved.next);
    const destination = profile.profile_completed ? next : `/onboarding?next=${encodeURIComponent(next)}`;
    const res = NextResponse.redirect(new URL(destination, origin));
    res.cookies.delete({ name: OAUTH_COOKIE, path: "/auth" });
    return res;
  } catch (err) {
    console.error("google sign-in failed", err);
    return fail();
  }
}

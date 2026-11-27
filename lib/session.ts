import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { query, queryOne } from "@/lib/db";

export const SESSION_COOKIE = "s2e_session";
const SESSION_DAYS = 30;

const hash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

/** Creates a session for the user and sets the cookie. Route Handlers / Server Actions only. */
export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await query("insert into sessions (id, user_id, expires_at) values ($1, $2, $3)", [hash(token), userId, expires]);
  // Opportunistic cleanup of expired sessions.
  await query("delete from sessions where expires_at < now()");
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(expires));
}

/** The user id of the current session, or null. */
export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await queryOne<{ user_id: string }>(
    "select user_id from sessions where id = $1 and expires_at > now()",
    [hash(token)],
  );
  return row?.user_id ?? null;
}

/** Deletes the current session and clears the cookie. */
export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await query("delete from sessions where id = $1", [hash(token)]);
  store.delete(SESSION_COOKIE);
}

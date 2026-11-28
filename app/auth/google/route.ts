import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth";
import { googleAuthUrl, OAUTH_COOKIE } from "@/lib/google";
import { appOrigin } from "@/lib/url";

/** Starts Google sign-in: stores state + PKCE verifier in a short-lived cookie, then redirects. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = appOrigin(request);
  const next = safeNext(searchParams.get("next"));

  const state = crypto.randomBytes(16).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");

  let url: string;
  try {
    url = googleAuthUrl({ origin, state, codeChallenge });
  } catch (err) {
    console.error(err);
    return NextResponse.redirect(new URL("/login?error=config", origin));
  }

  const response = NextResponse.redirect(url);
  response.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, codeVerifier, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth",
    maxAge: 10 * 60,
  });
  return response;
}

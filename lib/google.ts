import "server-only";

/** Minimal Google OAuth 2.0 / OpenID Connect (authorization code flow with PKCE). */

/** Short-lived cookie holding the OAuth state and PKCE verifier during sign-in. */
export const OAUTH_COOKIE = "s2e_oauth";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

export interface GoogleUser {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  picture?: string;
}

function config() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are not set.");
  }
  return { clientId, clientSecret };
}

/** The redirect URI registered in Google Cloud Console. */
export function redirectUri(origin: string) {
  return `${process.env.APP_URL || origin}/auth/callback`;
}

export function googleAuthUrl(input: { origin: string; state: string; codeChallenge: string }) {
  const { clientId } = config();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri(input.origin),
    response_type: "code",
    scope: "openid email profile",
    state: input.state,
    code_challenge: input.codeChallenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${AUTH_URL}?${params}`;
}

export async function exchangeCode(input: { origin: string; code: string; codeVerifier: string }): Promise<GoogleUser> {
  const { clientId, clientSecret } = config();
  const tokenRes = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: input.code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri(input.origin),
      grant_type: "authorization_code",
      code_verifier: input.codeVerifier,
    }),
    cache: "no-store",
  });
  if (!tokenRes.ok) throw new Error(`Google token exchange failed (${tokenRes.status})`);
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  const userRes = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${access_token}` },
    cache: "no-store",
  });
  if (!userRes.ok) throw new Error(`Google userinfo failed (${userRes.status})`);
  return userRes.json();
}

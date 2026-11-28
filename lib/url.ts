/**
 * The site's public origin, e.g. "https://stats2econo.com".
 *
 * Behind a reverse proxy (nginx), Next.js sees the internal address
 * (e.g. https://localhost:3000) in request.url, so absolute redirects must
 * use APP_URL instead. Falls back to the request origin when APP_URL is unset.
 */
export function appOrigin(request: { nextUrl: { origin: string } }) {
  return (process.env.APP_URL || request.nextUrl.origin).replace(/\/+$/, "");
}

/** Absolute URL on this site for a path like "/login?error=auth". */
export function appUrl(path: string, request: { nextUrl: { origin: string } }) {
  return new URL(path, appOrigin(request));
}

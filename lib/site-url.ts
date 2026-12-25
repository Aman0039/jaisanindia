/** Where the site lives when nothing else says so. */
export const DEFAULT_SITE_URL = "https://jaisan.vercel.app";

type Settings = { configured?: string; onVercel?: string; vercelDomain?: string };

/** The origin of an address typed by a person, or null. "example.com" is accepted and means https. */
function originOf(value: string | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : null;
  } catch {
    return null;
  }
}

const isLocal = (origin: string) => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(origin).hostname);

/**
 * The public address, for canonical links, the sitemap and sharing pictures. Never throws: an empty or mistyped
 * setting must not stop a build. On Vercel a localhost value copied from a local .env is ignored, and without a
 * setting the project's own production domain is used.
 */
export function resolveSiteUrl({ configured, onVercel, vercelDomain }: Settings): string {
  const own = originOf(configured);
  if (own && !(onVercel && isLocal(own))) return own;
  return originOf(vercelDomain) ?? DEFAULT_SITE_URL;
}

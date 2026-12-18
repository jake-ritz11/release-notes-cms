/** The site's public address, for share images, the feed and copied links. Set SITE_URL when deployed. */
export const SITE_URL = (
  process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3300")
).replace(/\/$/, "");

export const SITE_TITLE = "Claude Code release notes";

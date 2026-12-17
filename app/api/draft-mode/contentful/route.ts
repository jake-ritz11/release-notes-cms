import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

/**
 * Contentful's content preview opens /api/draft-mode/contentful?secret=…&path=/releases/{version}.
 * The secret is shared with the preview URL in the space settings; the path must be a page of this site.
 */
export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const secret = process.env.CONTENTFUL_PREVIEW_SECRET;
  if (!secret || searchParams.get("secret") !== secret) return new Response("Invalid secret", { status: 401 });
  const path = searchParams.get("path") ?? "/";
  const safe = /^\/(releases\/\d+\.\d+\.\d+)?$/.test(path) ? path : "/";
  (await draftMode()).enable();
  redirect(safe);
}

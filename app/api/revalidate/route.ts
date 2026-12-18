import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity's publish webhook. A signed call refreshes every cached read tagged "releases", and every page
 * under the root layout: release pages are prerendered whole, and the tag alone leaves their copy stale.
 */
export async function POST(req: NextRequest) {
  const { isValidSignature } = await parseBody(req, process.env.SANITY_REVALIDATE_SECRET, true);
  if (!isValidSignature) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag("releases", "max");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}

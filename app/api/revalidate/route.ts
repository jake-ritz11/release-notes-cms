import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/** Sanity's publish webhook. A signed call refreshes every cached read tagged "releases". */
export async function POST(req: NextRequest) {
  const { isValidSignature } = await parseBody(req, process.env.SANITY_REVALIDATE_SECRET, true);
  if (!isValidSignature) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag("releases", "max");
  return NextResponse.json({ ok: true });
}

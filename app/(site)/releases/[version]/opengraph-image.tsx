import { notFound } from "next/navigation";
import { getRelease } from "@/lib/data";
import { OG_SIZE, releaseImage } from "@/lib/og";

export const alt = "A Claude Code release: its version, date and kinds of change";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ version: string }> }) {
  const { version } = await params;
  const release = await getRelease(version, false);
  if (!release) notFound();
  return releaseImage(release);
}

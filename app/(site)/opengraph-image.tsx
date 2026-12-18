import { getTotals } from "@/lib/data";
import { OG_SIZE, siteImage } from "@/lib/og";

export const alt = "Claude Code release notes: every release, from a headless CMS";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const { releases, changes } = await getTotals();
  return siteImage(releases, changes);
}

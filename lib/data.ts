import { cacheLife, cacheTag } from "next/cache";
import { content } from "@/lib/content";

/** Cached reads. A CMS publish webhook calls revalidateTag("releases") so the next request sees the change. */
export async function getReleases() {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return content().releases();
}

export async function getRelease(version: string) {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return content().release(version);
}

export async function getSurfaces() {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return content().surfaces();
}

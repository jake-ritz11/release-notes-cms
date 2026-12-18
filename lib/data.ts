import { cacheLife, cacheTag } from "next/cache";
import { content, listPage, newestFirst, NO_FILTERS, type Filters } from "@/lib/content";

/**
 * Cached reads. A CMS publish webhook calls revalidateTag("releases") so the next request sees the change.
 * Callers read draftMode() outside these and pass it in; in draft mode Next skips the cache.
 */
export async function getPage(filters: Filters, page: number, draft: boolean) {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return listPage(await content(), filters, page, 12, { draft });
}

export async function getRelease(version: string, draft: boolean) {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return (await content()).release(version, { draft });
}

export async function getSurfaces(draft: boolean) {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return (await content()).surfaces({ draft });
}

export async function getVersions() {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  const index = await (await content()).index(NO_FILTERS);
  return index.map((e) => e.version).sort(newestFirst);
}

/** Totals for the site's share image. */
export async function getTotals() {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  const { total, changes } = await listPage(await content(), NO_FILTERS, 1, 1, {});
  return { releases: total, changes };
}

/** The newest releases with all their changes, for the feed. */
export async function getLatest(count: number) {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  return (await listPage(await content(), NO_FILTERS, 1, count, {})).releases;
}

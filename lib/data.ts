import { cacheLife, cacheTag } from "next/cache";
import { content, listPage, newestFirst, NO_FILTERS, type Filters } from "@/lib/content";
import { CHANGE_KINDS, type ChangeKind } from "@/lib/content/types";

/**
 * Cached reads. The publish webhook expires the "releases" tag, so the next request sees the change.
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

/** `all` is every kind, `everywhere` every surface; each with the other filters applied. */
export type OptionCounts = {
  all: number;
  everywhere: number;
  kinds: Record<ChangeKind, number>;
  surfaces: Record<string, number>;
};

/**
 * How many changes each filter option would give, counted with the other filters applied and that one
 * replaced, so picking one option never hides what the others hold. "core" is the untagged CLI.
 */
export async function getCounts(filters: Filters, surfaces: string[], draft: boolean): Promise<OptionCounts> {
  "use cache";
  cacheTag("releases");
  cacheLife("hours");
  const source = await content();
  const total = async (f: Filters) =>
    (await source.index(f, { draft })).reduce((n, e) => n + e.matches, 0);
  const [all, everywhere, kinds, bySurface] = await Promise.all([
    total({ ...filters, kind: null }),
    total({ ...filters, surface: null }),
    Promise.all(CHANGE_KINDS.map(async (kind) => [kind, await total({ ...filters, kind })] as const)),
    Promise.all(["core", ...surfaces].map(async (surface) => [surface, await total({ ...filters, surface })] as const)),
  ]);
  return {
    all,
    everywhere,
    kinds: Object.fromEntries(kinds) as Record<ChangeKind, number>,
    surfaces: Object.fromEntries(bySurface),
  };
}

/** What the toolbar fills in after it renders: counts per option and the surfaces to choose from. */
export async function getToolbarData(filters: Filters, draft: boolean) {
  const surfaces = await getSurfaces(draft);
  const counts = await getCounts(filters, surfaces.map((s) => s.slug), draft);
  return { counts, surfaces };
}

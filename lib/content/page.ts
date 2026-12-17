import type { ContentSource, Filters, ReadOptions, Release } from "./types";

/** Compares "2.1.352" style versions numerically, newest first. */
export function newestFirst(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

export type ReleasePage = { releases: Release[]; page: number; pages: number; total: number; changes: number };

/** One page of the filtered list. Sorting and paging happen here, so every source pages the same way. */
export async function listPage(
  source: ContentSource,
  filters: Filters,
  page: number,
  perPage: number,
  opts?: ReadOptions,
): Promise<ReleasePage> {
  const index = (await source.index(filters, opts)).sort((a, b) => newestFirst(a.version, b.version));
  const pages = Math.max(1, Math.ceil(index.length / perPage));
  const current = Math.min(pages, Math.max(1, page));
  const slice = index.slice((current - 1) * perPage, current * perPage).map((e) => e.version);
  const releases = (await source.releases(slice, filters, opts)).sort((a, b) => newestFirst(a.version, b.version));
  return {
    releases,
    page: current,
    pages,
    total: index.length,
    changes: index.reduce((n, e) => n + e.matches, 0),
  };
}

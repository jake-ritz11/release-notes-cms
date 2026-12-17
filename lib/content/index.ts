import { fileSource } from "./file";
import type { ContentSource } from "./types";

export type { Change, ChangeKind, ContentSource, Filters, IndexEntry, ReadOptions, Release, Surface } from "./types";
export { CHANGE_KINDS } from "./types";
export { hasFilters, NO_FILTERS, readFilters } from "./filter";
export { listPage, newestFirst } from "./page";

export type SourceName = "file" | "sanity" | "contentful";

export const sourceName = (): SourceName => (process.env.CONTENT_SOURCE as SourceName | undefined) ?? "file";

/** The source the site reads, picked by CONTENT_SOURCE. Every adapter returns the same shapes. */
export async function content(): Promise<ContentSource> {
  switch (sourceName()) {
    case "file":
      return fileSource();
    case "sanity":
      return (await import("@/sanity/source")).sanitySource();
    case "contentful":
      return (await import("@/contentful/source")).contentfulSource();
    default:
      throw new Error(`Unknown CONTENT_SOURCE "${process.env.CONTENT_SOURCE}"`);
  }
}

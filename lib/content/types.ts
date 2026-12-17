/** The content model every source maps to. The site reads only these shapes, so a CMS is an adapter. */

export const CHANGE_KINDS = ["added", "fixed", "improved", "changed", "removed", "other"] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];

/** Where a change applies: the VS Code extension, Claude Code on the web, Remote Control, and so on. */
export type Surface = { slug: string; name: string };

export type Change = {
  kind: ChangeKind;
  /** The note's text, with inline `code` kept as Markdown backticks. */
  text: string;
  surface: Surface | null;
  /** GitHub issue numbers in anthropics/claude-code the note cites. */
  issues: number[];
  /** The version this fixes a regression from, when the note says so. */
  regressionOf: string | null;
};

export type Release = {
  version: string;
  /** When the version was published to npm; null for the few versions npm no longer lists. */
  date: string | null;
  changes: Change[];
  /** The CMS entry this came from, for click-to-edit tags in preview. Not set by the file source. */
  entryId?: string;
};

/** "core" means changes with no surface tag: the CLI itself. */
export type Filters = { kind: ChangeKind | null; surface: string | null; q: string };

/** One release in a filtered index: enough to sort and page without loading its changes. */
export type IndexEntry = { version: string; date: string | null; matches: number };

/** Read options every call takes. `draft` asks for unpublished edits, for preview. */
export type ReadOptions = { draft?: boolean };

export interface ContentSource {
  readonly name: string;
  /** Every release with at least one change matching `filters`, in no particular order. */
  index(filters: Filters, opts?: ReadOptions): Promise<IndexEntry[]>;
  /** These releases with only their matching changes. */
  releases(versions: string[], filters: Filters, opts?: ReadOptions): Promise<Release[]>;
  release(version: string, opts?: ReadOptions): Promise<Release | null>;
  surfaces(opts?: ReadOptions): Promise<Surface[]>;
}

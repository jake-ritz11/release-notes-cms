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
};

export interface ContentSource {
  readonly name: string;
  /** Releases newest first, with their changes. */
  releases(): Promise<Release[]>;
  release(version: string): Promise<Release | null>;
  surfaces(): Promise<Surface[]>;
}

import { fileSource } from "./file";
import type { ContentSource } from "./types";

export type { Change, ChangeKind, ContentSource, Release, Surface } from "./types";
export { CHANGE_KINDS } from "./types";

/** The source the site reads, picked by CONTENT_SOURCE. Every adapter returns the same shapes. */
export function content(): ContentSource {
  switch (process.env.CONTENT_SOURCE ?? "file") {
    case "file":
      return fileSource();
    default:
      throw new Error(`Unknown CONTENT_SOURCE "${process.env.CONTENT_SOURCE}"`);
  }
}

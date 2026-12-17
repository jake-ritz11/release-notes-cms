import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ContentSource, Release, Surface } from "./types";

/** Reads data/releases.json, the parsed changelog. It is the baseline the CMS adapters are checked against. */
export function fileSource(): ContentSource {
  let cache: Promise<Release[]> | null = null;
  const all = () =>
    (cache ??= readFile(path.join(process.cwd(), "data/releases.json"), "utf8").then(
      (text) => JSON.parse(text) as Release[],
    ));
  return {
    name: "file",
    releases: all,
    release: async (version) => (await all()).find((r) => r.version === version) ?? null,
    surfaces: async () => {
      const seen = new Map<string, Surface>();
      for (const r of await all()) for (const c of r.changes) if (c.surface) seen.set(c.surface.slug, c.surface);
      return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
  };
}

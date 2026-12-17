import { readFile } from "node:fs/promises";
import path from "node:path";
import { matches, terms } from "./filter";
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
    async index(filters) {
      const words = terms(filters.q);
      return (await all())
        .map((r) => ({ version: r.version, date: r.date, matches: r.changes.filter((c) => matches(c, filters, words)).length }))
        .filter((e) => e.matches);
    },
    async releases(versions, filters) {
      const words = terms(filters.q);
      const wanted = new Set(versions);
      return (await all())
        .filter((r) => wanted.has(r.version))
        .map((r) => ({ ...r, changes: r.changes.filter((c) => matches(c, filters, words)) }));
    },
    release: async (version) => (await all()).find((r) => r.version === version) ?? null,
    surfaces: async () => {
      const seen = new Map<string, Surface>();
      for (const r of await all()) for (const c of r.changes) if (c.surface) seen.set(c.surface.slug, c.surface);
      return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
  };
}

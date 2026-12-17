import { matches, terms } from "./filter";
import type { ContentSource, ReadOptions, Release, Surface } from "./types";

/**
 * A source that loads every release and filters in the app. The file baseline works this way, and so
 * does Contentful: its changes sit in a JSON field, which its query API cannot filter or count inside.
 */
export function memorySource(name: string, load: (opts?: ReadOptions) => Promise<Release[]>): ContentSource {
  return {
    name,
    async index(filters, opts) {
      const words = terms(filters.q);
      return (await load(opts))
        .map((r) => ({ version: r.version, date: r.date, matches: r.changes.filter((c) => matches(c, filters, words)).length }))
        .filter((e) => e.matches);
    },
    async releases(versions, filters, opts) {
      const words = terms(filters.q);
      const wanted = new Set(versions);
      return (await load(opts))
        .filter((r) => wanted.has(r.version))
        .map((r) => ({ ...r, changes: r.changes.filter((c) => matches(c, filters, words)) }));
    },
    release: async (version, opts) => (await load(opts)).find((r) => r.version === version) ?? null,
    async surfaces(opts) {
      const seen = new Map<string, Surface>();
      for (const r of await load(opts)) for (const c of r.changes) if (c.surface) seen.set(c.surface.slug, c.surface);
      return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
  };
}

import { createClient, stegaClean } from "next-sanity";
import { terms } from "@/lib/content/filter";
import type { Change, ContentSource, Filters, IndexEntry, ReadOptions, Release, Surface } from "@/lib/content/types";
import { apiVersion, dataset, projectId, studioUrl } from "./env";

/** Past Sanity's CDN: the publish webhook rebuilds pages at once, and the CDN can still hold the old copy then. Next caches every read anyway. */
const published = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" });

/** Drafts need a read token. Stega marks the note text so Presentation can jump from the page to the field. */
const drafts = () =>
  published.withConfig({
    token: process.env.SANITY_API_READ_TOKEN,
    useCdn: false,
    perspective: "drafts",
    stega: { enabled: true, studioUrl, filter: (props) => props.sourcePath.at(-1) === "text" },
  });

const client = (opts?: ReadOptions) => (opts?.draft ? drafts() : published);

/** The same rules as lib/content/filter.ts, in GROQ. Search uses Sanity's word-prefix text match. */
const MATCH = `($kind == null || kind == $kind)
  && ($surface == null || ($surface == "core" && !defined(surface)) || surface->slug.current == $surface)
  && ($terms == [] || text match $terms)`;

const params = (f: Filters) => ({
  kind: f.kind,
  surface: f.surface,
  terms: terms(f.q).map((t) => `${t}*`),
});

const CHANGE = `{
  kind,
  text,
  "surface": surface->{ name, "slug": slug.current },
  "issues": coalesce(issues, []),
  "regressionOf": coalesce(regressionOf, null)
}`;

const cleanChange = (c: Change): Change => ({
  ...c,
  kind: stegaClean(c.kind),
  surface: c.surface ? { name: stegaClean(c.surface.name), slug: stegaClean(c.surface.slug) } : null,
  regressionOf: stegaClean(c.regressionOf),
});

const cleanRelease = (r: Release): Release => ({
  version: stegaClean(r.version),
  date: stegaClean(r.date),
  changes: r.changes.map(cleanChange),
});

export function sanitySource(): ContentSource {
  if (!projectId) throw new Error("CONTENT_SOURCE=sanity needs NEXT_PUBLIC_SANITY_PROJECT_ID");
  return {
    name: "sanity",
    async index(filters, opts) {
      const rows = await client(opts).fetch<IndexEntry[]>(
        `*[_type == "release"]{ version, date, "matches": count(changes[${MATCH}]) }[matches > 0]`,
        params(filters),
      );
      return rows.map((r) => ({ ...r, version: stegaClean(r.version), date: stegaClean(r.date) }));
    },
    async releases(versions, filters, opts) {
      const rows = await client(opts).fetch<Release[]>(
        `*[_type == "release" && version in $versions]{ version, date, "changes": changes[${MATCH}]${CHANGE} }`,
        { ...params(filters), versions },
      );
      return rows.map(cleanRelease);
    },
    async release(version, opts) {
      const row = await client(opts).fetch<Release | null>(
        `*[_type == "release" && version == $version][0]{ version, date, "changes": changes[]${CHANGE} }`,
        { version },
      );
      return row && cleanRelease(row);
    },
    async surfaces(opts) {
      const rows = await client(opts).fetch<Surface[]>(`*[_type == "surface"] | order(name asc){ name, "slug": slug.current }`);
      return rows.map((s) => ({ name: stegaClean(s.name), slug: stegaClean(s.slug) }));
    },
  };
}

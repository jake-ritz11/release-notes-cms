import { createClient, type EntryFieldTypes, type EntrySkeletonType } from "contentful";
import { memorySource } from "@/lib/content/memory";
import { CHANGE_KINDS, type Change, type ChangeKind, type ContentSource, type ReadOptions, type Release, type Surface } from "@/lib/content/types";
import type { StoredChange } from "./model";
import { environment, spaceId } from "./env";

type SurfaceSkeleton = EntrySkeletonType<{ name: EntryFieldTypes.Symbol; slug: EntryFieldTypes.Symbol }, "surface">;
type ReleaseSkeleton = EntrySkeletonType<
  {
    version: EntryFieldTypes.Symbol;
    date: EntryFieldTypes.Date;
    changes: EntryFieldTypes.Object<{ items: StoredChange[] }>;
  },
  "release"
>;

const delivery = () =>
  createClient({ space: spaceId, environment, accessToken: process.env.CONTENTFUL_DELIVERY_TOKEN ?? "" });

/** The Preview API returns drafts and unpublished changes; it needs its own token. */
const preview = () =>
  createClient({
    space: spaceId,
    environment,
    accessToken: process.env.CONTENTFUL_PREVIEW_TOKEN ?? "",
    host: "preview.contentful.com",
  });

const isKind = (k: unknown): k is ChangeKind => (CHANGE_KINDS as readonly unknown[]).includes(k);

/** The JSON field is not checked by the editor, so anything malformed is dropped here instead. */
function toChange(c: StoredChange, surfaces: Map<string, Surface>): Change | null {
  if (!c || typeof c.text !== "string" || !isKind(c.kind)) return null;
  return {
    kind: c.kind,
    text: c.text,
    surface: (c.surface && surfaces.get(c.surface)) || null,
    issues: Array.isArray(c.issues) ? c.issues.filter((n) => Number.isInteger(n)) : [],
    regressionOf: typeof c.regressionOf === "string" ? c.regressionOf : null,
  };
}

async function load(opts?: ReadOptions): Promise<Release[]> {
  const client = (opts?.draft ? preview() : delivery()).withoutUnresolvableLinks;
  const [surfaceEntries, releaseEntries] = await Promise.all([
    client.getEntries<SurfaceSkeleton>({ content_type: "surface", limit: 1000 }),
    client.getEntries<ReleaseSkeleton>({ content_type: "release", limit: 1000 }),
  ]);
  const surfaces = new Map<string, Surface>(
    surfaceEntries.items.map((e) => [e.fields.slug, { slug: e.fields.slug, name: e.fields.name }]),
  );
  return releaseEntries.items
    .filter((e) => e.fields.version)
    .map((e) => ({
      version: e.fields.version,
      date: e.fields.date ?? null,
      entryId: e.sys.id,
      changes: (e.fields.changes?.items ?? []).map((c) => toChange(c, surfaces)).filter((c): c is Change => c !== null),
    }));
}

export function contentfulSource(): ContentSource {
  if (!spaceId) throw new Error("CONTENT_SOURCE=contentful needs CONTENTFUL_SPACE_ID");
  return memorySource("contentful", load);
}

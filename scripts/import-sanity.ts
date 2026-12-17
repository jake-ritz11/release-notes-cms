/**
 * Loads data/releases.json into Sanity. Safe to run again: documents have fixed ids, so it replaces them.
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN (an Editor token) in .env.local.
 */
import { readFileSync } from "node:fs";
import { createClient, type IdentifiedSanityDocumentStub } from "@sanity/client";
import type { Release } from "../lib/content/types.ts";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!projectId || !token) throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local");

const client = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2026-12-01",
  token,
  useCdn: false,
});

const releases = JSON.parse(readFileSync("data/releases.json", "utf8")) as Release[];
const surfaceId = (slug: string) => `surface-${slug}`;

const surfaces = new Map<string, string>();
for (const r of releases) for (const c of r.changes) if (c.surface) surfaces.set(c.surface.slug, c.surface.name);

const docs: IdentifiedSanityDocumentStub[] = [
  ...[...surfaces].map(([slug, name]) => ({
    _id: surfaceId(slug),
    _type: "surface",
    name,
    slug: { _type: "slug", current: slug },
  })),
  ...releases.map((r) => ({
    _id: `release-${r.version.replaceAll(".", "-")}`,
    _type: "release",
    version: r.version,
    ...(r.date ? { date: r.date } : {}),
    changes: r.changes.map((c, i) => ({
      _key: `c${i}`,
      _type: "change",
      kind: c.kind,
      text: c.text,
      ...(c.surface ? { surface: { _type: "reference", _ref: surfaceId(c.surface.slug) } } : {}),
      ...(c.issues.length ? { issues: c.issues } : {}),
      ...(c.regressionOf ? { regressionOf: c.regressionOf } : {}),
    })),
  })),
];

const BATCH = 25;
for (let i = 0; i < docs.length; i += BATCH) {
  const tx = client.transaction();
  for (const doc of docs.slice(i, i + BATCH)) tx.createOrReplace(doc);
  await tx.commit({ visibility: "async" });
  process.stdout.write(`\r${Math.min(i + BATCH, docs.length)} / ${docs.length} documents`);
}
console.log(`\n${surfaces.size} surfaces and ${releases.length} releases imported.`);

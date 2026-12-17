/**
 * Creates the content model (contentful/model.ts) and loads data/releases.json into Contentful, then
 * publishes everything. Safe to run again: entries have fixed ids. Needs CONTENTFUL_SPACE_ID and
 * CONTENTFUL_MANAGEMENT_TOKEN in .env.local.
 */
import { readFileSync } from "node:fs";
import { createClient } from "contentful-management";
import { CONTENT_TYPES, type StoredChange } from "../contentful/model.ts";
import type { Release } from "../lib/content/types.ts";

const spaceId = process.env.CONTENTFUL_SPACE_ID;
const accessToken = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const environmentId = process.env.CONTENTFUL_ENVIRONMENT ?? "master";
if (!spaceId || !accessToken) throw new Error("Set CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN in .env.local");

const cma = createClient({ accessToken }, { type: "plain", defaults: { spaceId, environmentId } });
const L = "en-US";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The management API allows about 7 requests a second on the free plan; retry when it says to wait. */
async function call<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      const status = (e as { status?: number }).status ?? Number((e as { name?: string }).name === "RateLimitExceeded" ? 429 : 0);
      if (status === 429 && attempt < 8) {
        await sleep(1000 * (attempt + 1));
        continue;
      }
      throw e;
    }
  }
}

for (const type of CONTENT_TYPES) {
  const body = { name: type.name, displayField: type.displayField, description: type.description, fields: type.fields };
  let current;
  try {
    current = await call(() => cma.contentType.get({ contentTypeId: type.id }));
  } catch {
    current = null;
  }
  const saved = current
    ? await call(() => cma.contentType.update({ contentTypeId: type.id }, { ...current, ...body }))
    : await call(() => cma.contentType.createWithId({ contentTypeId: type.id }, body));
  await call(() => cma.contentType.publish({ contentTypeId: type.id }, saved));
  console.log(`content type ${type.id} published`);
}

async function upsert(entryId: string, contentTypeId: string, fields: Record<string, unknown>) {
  const localized = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, { [L]: v }]));
  let entry;
  try {
    const current = await call(() => cma.entry.get({ entryId }));
    entry = await call(() => cma.entry.update({ entryId }, { ...current, fields: localized }));
  } catch (e) {
    if ((e as { status?: number }).status !== 404 && !String((e as Error).message).includes("NotFound")) throw e;
    entry = await call(() => cma.entry.createWithId({ entryId, contentTypeId }, { fields: localized }));
  }
  await call(() => cma.entry.publish({ entryId }, entry));
}

const releases = JSON.parse(readFileSync("data/releases.json", "utf8")) as Release[];
const surfaces = new Map<string, string>();
for (const r of releases) for (const c of r.changes) if (c.surface) surfaces.set(c.surface.slug, c.surface.name);

for (const [slug, name] of surfaces) await upsert(`surface-${slug}`, "surface", { name, slug });
console.log(`${surfaces.size} surfaces published`);

let done = 0;
for (const r of releases) {
  const items: StoredChange[] = r.changes.map((c) => ({
    kind: c.kind,
    text: c.text,
    surface: c.surface?.slug ?? null,
    issues: c.issues,
    regressionOf: c.regressionOf,
  }));
  await upsert(`release-${r.version.replaceAll(".", "-")}`, "release", {
    version: r.version,
    ...(r.date ? { date: r.date } : {}),
    changes: { items },
  });
  process.stdout.write(`\r${++done} / ${releases.length} releases`);
}
console.log("\nImported and published.");

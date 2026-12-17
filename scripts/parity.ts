/**
 * Checks a CMS source against the file baseline: the same filters must give the same releases and changes.
 * Run with CONTENT_SOURCE set, for example `npm run parity -- sanity`.
 */
import { fileSource } from "../lib/content/file.ts";
import { listPage } from "../lib/content/page.ts";
import type { ContentSource, Filters } from "../lib/content/types.ts";

const name = process.argv[2];
const other: ContentSource =
  name === "sanity"
    ? (await import("../sanity/source.ts")).sanitySource()
    : name === "contentful"
      ? (await import("../contentful/source.ts")).contentfulSource()
      : (() => {
          throw new Error(`Unknown source ${name}`);
        })();
const base = fileSource();

const CASES: Filters[] = [
  { kind: null, surface: null, q: "" },
  { kind: "fixed", surface: null, q: "" },
  { kind: "removed", surface: null, q: "" },
  { kind: null, surface: "vs-code", q: "" },
  { kind: null, surface: "core", q: "" },
  { kind: null, surface: null, q: "worktree" },
  { kind: "added", surface: null, q: "hook" },
  { kind: "fixed", surface: "windows", q: "path" },
  { kind: null, surface: null, q: "/compact" },
  { kind: null, surface: null, q: "auto-compact" },
  { kind: null, surface: null, q: "settings.json" },
  { kind: null, surface: null, q: "mcp server" },
];

let failures = 0;
for (const f of CASES) {
  for (const page of [1, 3]) {
    const [a, b] = await Promise.all([listPage(base, f, page, 12), listPage(other, f, page, 12)]);
    const sig = (p: typeof a) =>
      JSON.stringify({ total: p.total, changes: p.changes, releases: p.releases.map((r) => [r.version, r.date && new Date(r.date).toISOString(), r.changes.map((c) => [c.kind, c.text, c.surface?.slug ?? null, c.issues, c.regressionOf])]) });
    const ok = sig(a) === sig(b);
    if (!ok) failures++;
    console.log(`${ok ? "same" : "DIFF"}  ${JSON.stringify(f)} page ${page}: file ${a.total}/${a.changes}, ${name} ${b.total}/${b.changes}`);
  }
}
console.log(failures ? `${failures} cases differ` : "Every case matches the file baseline.");
process.exit(failures ? 1 : 0);

/** Downloads Claude Code's public changelog and npm publish dates, and writes data/releases.json. */
import { writeFileSync } from "node:fs";
import { parseChangelog } from "../lib/content/parse.ts";

const CHANGELOG = "https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md";
const NPM = "https://registry.npmjs.org/@anthropic-ai/claude-code";

const markdown = await (await fetch(CHANGELOG)).text();
const registry = (await (await fetch(NPM)).json()) as { time: Record<string, string> };
const releases = parseChangelog(markdown, registry.time);
writeFileSync("data/releases.json", JSON.stringify(releases, null, 1) + "\n");
const changes = releases.reduce((n, r) => n + r.changes.length, 0);
console.log(`${releases.length} releases, ${changes} changes -> data/releases.json`);

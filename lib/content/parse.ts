import type { Change, ChangeKind, Release, Surface } from "./types";

/** Surface tags as the changelog writes them, in brackets or as a leading "Name:". */
const SURFACES: Record<string, string> = {
  VSCode: "VS Code",
  "Claude Tag": "Claude Tag",
  "Claude Code on the web": "Claude Code on the web",
  "Cloud sessions": "Cloud sessions",
  "Code Review": "Code Review",
  "Remote Control": "Remote Control",
  SDK: "SDK",
  IDE: "IDE",
  Windows: "Windows",
  Linux: "Linux",
  "Self-hosted runner": "Self-hosted runner",
  Gateway: "Gateway",
  Hooks: "Hooks",
  MCP: "MCP",
  Security: "Security",
  macOS: "macOS",
  Mods: "Mods",
};

/** The note's first word decides its kind. Most notes start with one of the five; the rest are synonyms. */
const KIND_WORDS: Record<string, ChangeKind> = {
  added: "added",
  add: "added",
  new: "added",
  introduced: "added",
  support: "added",
  fixed: "fixed",
  fix: "fixed",
  improved: "improved",
  improve: "improved",
  enhanced: "improved",
  faster: "improved",
  reduced: "improved",
  increased: "improved",
  hardened: "improved",
  changed: "changed",
  updated: "changed",
  renamed: "changed",
  reverted: "changed",
  restored: "changed",
  deprecated: "changed",
  enabled: "changed",
  removed: "removed",
};

export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function parseLine(line: string): Change {
  let text = line.replace(/^- /, "").trim();
  let surface: Surface | null = null;
  const bracket = /^\[([^\]]+)\]\s*/.exec(text);
  const colon = /^([A-Za-z][A-Za-z -]{1,24}):\s+/.exec(text);
  const tag = bracket?.[1] ?? (colon && SURFACES[colon[1]] ? colon[1] : undefined);
  if (tag && SURFACES[tag]) {
    surface = { slug: slugify(SURFACES[tag]), name: SURFACES[tag] };
    text = text.slice((bracket ?? colon)![0].length);
  }
  const word = /^(\w+)/.exec(text)?.[1]?.toLowerCase() ?? "";
  const kind = KIND_WORDS[word] ?? "other";
  const issues = [...text.matchAll(/anthropics\/claude-code#(\d+)/g)].map((m) => Number(m[1]));
  const regressionOf = /regression in (\d+\.\d+\.\d+)/.exec(text)?.[1] ?? null;
  return { kind, text, surface, issues, regressionOf };
}

/** Turns CHANGELOG.md into releases. `dates` maps a version to its npm publish time. */
export function parseChangelog(markdown: string, dates: Record<string, string> = {}): Release[] {
  const releases: Release[] = [];
  let current: Release | null = null;
  for (const raw of markdown.split(/\r?\n/)) {
    const heading = /^## (\S+)/.exec(raw);
    if (heading) {
      current = { version: heading[1], date: dates[heading[1]] ?? null, changes: [] };
      releases.push(current);
    } else if (current && raw.startsWith("- ")) {
      current.changes.push(parseLine(raw));
    } else if (current && /^\s+\S/.test(raw) && current.changes.length) {
      current.changes[current.changes.length - 1].text += " " + raw.trim();
    }
  }
  return releases;
}

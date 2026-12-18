import type { ChangeKind, Filters, Release } from "@/lib/content";

export const KIND_LABEL: Record<ChangeKind, string> = {
  added: "Added",
  improved: "Improved",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed",
  other: "Other",
};
/** The order groups, chips and counts use everywhere, so every release reads the same way. */
export const ORDER: readonly ChangeKind[] = ["added", "improved", "changed", "fixed", "removed", "other"];
/** Kind colors for places CSS can't reach (the share images). The stylesheet's light values. */
export const KIND_COLOR: Record<ChangeKind, string> = {
  added: "#29a27e",
  improved: "#6672dd",
  changed: "#f25424",
  fixed: "#8d70de",
  removed: "#7a2340",
  other: "#9a9ba3",
};

export function groupByKind(release: Release) {
  return ORDER.map((kind) => [kind, release.changes.filter((c) => c.kind === kind)] as const).filter(([, c]) => c.length);
}

export function formatDate(iso: string | null) {
  if (!iso) return "Date not listed";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

/** A release as Markdown, the way CHANGELOG.md writes it, grouped by kind. */
export function releaseMarkdown(release: Release) {
  const lines = [`## ${release.version}${release.date ? ` (${formatDate(release.date)})` : ""}`];
  for (const [kind, changes] of groupByKind(release)) {
    lines.push("", `### ${KIND_LABEL[kind]}`, ...changes.map((c) => `- ${c.surface ? `[${c.surface.name}] ` : ""}${c.text}`));
  }
  return lines.join("\n") + "\n";
}

/** The URL for a set of filters; page 1 unless given. */
export function listHref(filters: Filters, change: Partial<Filters> = {}, page = 1) {
  const f = { ...filters, ...change };
  const q = new URLSearchParams();
  if (f.kind) q.set("kind", f.kind);
  if (f.surface) q.set("surface", f.surface);
  if (f.q) q.set("q", f.q);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `/?${s}` : "/";
}

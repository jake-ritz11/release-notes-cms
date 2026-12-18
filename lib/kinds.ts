import type { ChangeKind, Release } from "@/lib/content";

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
/** Kind colors for places CSS can't reach (the share images). Same values as the stylesheet. */
export const KIND_COLOR: Record<ChangeKind, string> = {
  added: "#4ade80",
  improved: "#60a5fa",
  changed: "#fbbf24",
  fixed: "#a78bfa",
  removed: "#f87171",
  other: "#71717a",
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

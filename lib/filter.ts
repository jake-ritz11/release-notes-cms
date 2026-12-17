import { CHANGE_KINDS, type ChangeKind, type Release } from "@/lib/content";

export type Filters = { kind: ChangeKind | null; surface: string | null; q: string };

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => (Array.isArray(params[k]) ? params[k][0] : params[k]) ?? "";
  const kind = one("kind");
  return {
    kind: (CHANGE_KINDS as readonly string[]).includes(kind) ? (kind as ChangeKind) : null,
    surface: one("surface") || null,
    q: one("q").trim(),
  };
}

/** Keeps only the changes that match, and drops releases left empty. */
export function applyFilters(releases: Release[], f: Filters): Release[] {
  if (!f.kind && !f.surface && !f.q) return releases;
  const q = f.q.toLowerCase();
  return releases
    .map((r) => ({
      ...r,
      changes: r.changes.filter(
        (c) =>
          (!f.kind || c.kind === f.kind) &&
          (!f.surface || (f.surface === "core" ? !c.surface : c.surface?.slug === f.surface)) &&
          (!q || c.text.toLowerCase().includes(q)),
      ),
    }))
    .filter((r) => r.changes.length);
}

import { CHANGE_KINDS, type Change, type ChangeKind, type Filters } from "./types";

export const NO_FILTERS: Filters = { kind: null, surface: null, q: "" };

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => (Array.isArray(params[k]) ? params[k][0] : params[k]) ?? "";
  const kind = one("kind");
  return {
    kind: (CHANGE_KINDS as readonly string[]).includes(kind) ? (kind as ChangeKind) : null,
    surface: one("surface") || null,
    q: one("q").trim().slice(0, 80),
  };
}

export const hasFilters = (f: Filters) => Boolean(f.kind || f.surface || f.q);

/** Search terms: letters, digits and a few code characters, lowercased. */
export function terms(q: string): string[] {
  return q.toLowerCase().match(/[a-z0-9_/.-]+/g) ?? [];
}

/**
 * Search matches when every term starts a word in the note, the way a CMS text index matches
 * ("work" finds "worktree"). Kept the same in every source so results agree.
 */
export function matches(c: Change, f: Filters, words = terms(f.q)): boolean {
  if (f.kind && c.kind !== f.kind) return false;
  if (f.surface && (f.surface === "core" ? c.surface : c.surface?.slug !== f.surface)) return false;
  if (!words.length) return true;
  const text = c.text.toLowerCase();
  return words.every((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&")}`).test(text));
}

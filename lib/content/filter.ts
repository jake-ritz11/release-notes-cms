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

const segmenter = new Intl.Segmenter("en", { granularity: "word" });

/** Words by the Unicode word-boundary rules, lowercased: "core.worktree" is one word, "auto-compact" two. */
export function words(text: string): string[] {
  return [...segmenter.segment(text.toLowerCase())].filter((s) => s.isWordLike).map((s) => s.segment);
}

/** Search terms: the words of the query, split the same way as the notes. */
export const terms = (q: string): string[] => words(q);

/**
 * Search matches when every term starts a word in the note ("work" finds "worktree"), the way a CMS
 * text index matches. Words follow the Unicode boundary rules, as Sanity's index does, so results agree.
 */
export function matches(c: Change, f: Filters, queryTerms = terms(f.q)): boolean {
  if (f.kind && c.kind !== f.kind) return false;
  if (f.surface && (f.surface === "core" ? c.surface : c.surface?.slug !== f.surface)) return false;
  if (!queryTerms.length) return true;
  const noteWords = words(c.text);
  return queryTerms.every((t) => noteWords.some((w) => w.startsWith(t)));
}

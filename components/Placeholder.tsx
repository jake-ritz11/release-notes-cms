import type { Change, ChangeKind, Release } from "@/lib/content";
import { ReleaseCard } from "./ReleaseCard";

const note = (kind: ChangeKind, words: number): Change => ({
  kind,
  text: "Placeholder text ".repeat(words).trim(),
  surface: null,
  issues: [],
  regressionOf: null,
});

/** Releases shaped like typical ones: a few kinds, notes of one and two lines. */
const SHAPES: Release[] = [
  { version: "0.0.001", date: "2026-01-01", changes: [note("added", 9), note("added", 16), note("added", 6), note("added", 6), note("improved", 12), note("improved", 7), note("fixed", 14), note("fixed", 8), note("fixed", 10), note("fixed", 8)] },
  { version: "0.0.002", date: "2026-01-01", changes: [note("improved", 8), note("fixed", 15), note("fixed", 9)] },
  { version: "0.0.003", date: "2026-01-01", changes: [note("added", 11), note("changed", 7), note("fixed", 13), note("fixed", 6), note("fixed", 9), note("fixed", 6)] },
];

/**
 * The first load before the list arrives: real release cards with stand-in text, drawn as placeholders. They
 * take the shape the releases will, so nothing moves when the real ones replace them.
 */
export function ListPlaceholder() {
  return (
    <div className="placeholder" aria-hidden="true" inert>
      <p className="summary">
        <span className="bone">00,000 changes in 000 releases · page 1 of 00</span>
      </p>
      {SHAPES.map((r, i) => (
        <ReleaseCard key={i} release={r} fold />
      ))}
    </div>
  );
}

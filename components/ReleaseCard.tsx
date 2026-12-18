import Link from "next/link";
import { CHANGE_KINDS, type Change, type Release } from "@/lib/content";
import { NoteText } from "./NoteText";

export const KIND_LABEL = { added: "Added", improved: "Improved", changed: "Changed", fixed: "Fixed", removed: "Removed", other: "Other" };
export const ORDER = ["added", "improved", "changed", "fixed", "removed", "other"] as const satisfies readonly (typeof CHANGE_KINDS)[number][];
/** On the list, a group longer than this shows its first few and folds the rest. */
const FOLD_AFTER = 3;

export function formatDate(iso: string | null) {
  if (!iso) return "Date not listed";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

function Item({ change }: { change: Change }) {
  return (
    <li>
      {change.surface && <span className="surface">{change.surface.name}</span>}
      <NoteText text={change.text} />
    </li>
  );
}

/**
 * One release: version, date and counts per kind in a rail on the left, its changes grouped by kind on the
 * right in a fixed order so every release reads the same way.
 */
export function ReleaseCard({ release, heading = "h2", fold = false }: { release: Release; heading?: "h1" | "h2"; fold?: boolean }) {
  const H = heading;
  const groups = ORDER.map((kind) => [kind, release.changes.filter((c) => c.kind === kind)] as const).filter(([, c]) => c.length);
  return (
    <article className="release" aria-labelledby={`v-${release.version}`}>
      <header className="rail">
        <H id={`v-${release.version}`} className="version">
          {heading === "h2" ? <Link href={`/releases/${release.version}`}>{release.version}</Link> : release.version}
        </H>
        <time dateTime={release.date ?? undefined}>{formatDate(release.date)}</time>
        <ul className="counts" aria-label="Changes by kind">
          {groups.map(([kind, c]) => (
            <li key={kind} className={`kind-${kind}`}>
              <b>{c.length}</b> {KIND_LABEL[kind].toLowerCase()}
            </li>
          ))}
        </ul>
      </header>
      <div className="groups">
        {groups.map(([kind, changes]) => {
          const folded = fold && changes.length > FOLD_AFTER;
          return (
            <section key={kind} className={`group kind-${kind}`}>
              <h3>{KIND_LABEL[kind]}</h3>
              <ul>
                {(folded ? changes.slice(0, FOLD_AFTER) : changes).map((c, i) => (
                  <Item key={i} change={c} />
                ))}
              </ul>
              {folded && (
                <details>
                  <summary>Show all {changes.length}</summary>
                  <ul>
                    {changes.slice(FOLD_AFTER).map((c, i) => (
                      <Item key={i} change={c} />
                    ))}
                  </ul>
                </details>
              )}
            </section>
          );
        })}
      </div>
    </article>
  );
}

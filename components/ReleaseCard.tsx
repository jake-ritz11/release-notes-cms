import Link from "next/link";
import type { Change, Release } from "@/lib/content";
import {
  formatDate,
  groupByKind,
  KIND_LABEL,
  releaseMarkdown,
} from "@/lib/kinds";
import { CopyButton } from "./CopyButton";
import { NoteText } from "./NoteText";

/** On the list, a group longer than this shows its first few and folds the rest. */
const FOLD_AFTER = 3;

function Item({ change }: { change: Change }) {
  return (
    <li>
      {change.surface && <span className="surface">{change.surface.name}</span>}
      <NoteText text={change.text} />
    </li>
  );
}

/**
 * One release: a timeline rail on the left with its version, date, counts per kind and copy actions, and its
 * changes grouped by kind on the right. Under a search the release holds only the matches, and so does its copy.
 * The article is a size container: the layout follows the room the release has, not the screen.
 */
export function ReleaseCard({
  release,
  heading = "h2",
  fold = false,
  latest = false,
}: {
  release: Release;
  heading?: "h1" | "h2";
  fold?: boolean;
  latest?: boolean;
}) {
  const H = heading;
  const groups = groupByKind(release);
  const n = release.changes.length;
  return (
    <article
      className={`release${latest ? " latest" : ""}`}
      aria-labelledby={`v-${release.version}`}
    >
      <div className="release-grid">
        <header className="rail">
          <H id={`v-${release.version}`} className="version">
            {heading === "h2" ? (
              <Link href={`/releases/${release.version}`}>
                {release.version}
              </Link>
            ) : (
              release.version
            )}
            {latest && <span className="pill">Latest</span>}
          </H>
          <time dateTime={release.date ?? undefined}>
            {formatDate(release.date)}
          </time>
          <ul className="counts" aria-label="Changes by kind">
            {groups.map(([kind, c]) => (
              <li key={kind} className={`kind-${kind}`}>
                <b>{c.length}</b> {KIND_LABEL[kind].toLowerCase()}
              </li>
            ))}
          </ul>
          <div className="actions">
            <CopyButton
              icon="link"
              text={`/releases/${release.version}`}
              done={`Copied the link to ${release.version}`}
            >
              Copy link
            </CopyButton>
            <CopyButton
              icon="doc"
              text={releaseMarkdown(release)}
              done={`Copied ${release.version} as Markdown · ${n} ${n === 1 ? "change" : "changes"}`}
            >
              Copy as Markdown
            </CopyButton>
          </div>
        </header>
        <div className="groups">
          {groups.map(([kind, changes]) => {
            const folded = fold && changes.length > FOLD_AFTER;
            return (
              <section key={kind} className={`group kind-${kind}`}>
                <h3>{KIND_LABEL[kind]}</h3>
                <ul>
                  {(folded ? changes.slice(0, FOLD_AFTER) : changes).map(
                    (c, i) => (
                      <Item key={i} change={c} />
                    ),
                  )}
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
      </div>
    </article>
  );
}

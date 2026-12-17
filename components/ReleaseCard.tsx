import Link from "next/link";
import { CHANGE_KINDS, type Release } from "@/lib/content";
import { NoteText } from "./NoteText";

const KIND_LABEL = { added: "Added", improved: "Improved", changed: "Changed", fixed: "Fixed", removed: "Removed", other: "Other" };
const ORDER = ["added", "improved", "changed", "fixed", "removed", "other"] as const satisfies readonly (typeof CHANGE_KINDS)[number][];

export function formatDate(iso: string | null) {
  if (!iso) return "Date not listed";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

/** One release, its changes grouped by kind in a fixed order so releases read the same way. */
export function ReleaseCard({ release, heading = "h2" }: { release: Release; heading?: "h1" | "h2" }) {
  const H = heading;
  return (
    <article
      className="release"
      aria-labelledby={`v-${release.version}`}
      {...(release.entryId && {
        "data-contentful-entry-id": release.entryId,
        "data-contentful-field-id": "changes",
        "data-contentful-locale": "en-US",
      })}
    >
      <header className="release-head">
        <H id={`v-${release.version}`}>
          {heading === "h2" ? <Link href={`/releases/${release.version}`}>{release.version}</Link> : release.version}
        </H>
        <time dateTime={release.date ?? undefined}>{formatDate(release.date)}</time>
      </header>
      {ORDER.map((kind) => {
        const changes = release.changes.filter((c) => c.kind === kind);
        if (!changes.length) return null;
        return (
          <section key={kind} className="group">
            <h3 className={`kind kind-${kind}`}>
              {KIND_LABEL[kind]} <span className="count">{changes.length}</span>
            </h3>
            <ul>
              {changes.map((c, i) => (
                <li key={i}>
                  {c.surface && <span className="surface">{c.surface.name}</span>}
                  <NoteText text={c.text} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </article>
  );
}

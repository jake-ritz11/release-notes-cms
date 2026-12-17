import Link from "next/link";
import { Suspense } from "react";
import { CHANGE_KINDS } from "@/lib/content";
import { getReleases, getSurfaces } from "@/lib/data";
import { applyFilters, readFilters } from "@/lib/filter";
import { ReleaseCard } from "@/components/ReleaseCard";

const PER_PAGE = 12;

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main>
      <header className="intro">
        <h1>Claude Code release notes</h1>
        <p>
          An independent study: Claude Code&apos;s public changelog, modeled and served from a headless CMS. The notes
          come from the <a href="https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md">CHANGELOG.md</a> in
          anthropics/claude-code, and the dates from npm.
        </p>
      </header>
      <Suspense fallback={<p className="summary">Loading releases…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const filters = readFilters(params);
  const [all, surfaces] = await Promise.all([getReleases(), getSurfaces()]);
  const releases = applyFilters(all, filters);
  const pages = Math.max(1, Math.ceil(releases.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.page) || 1));
  const shown = releases.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const changes = releases.reduce((n, r) => n + r.changes.length, 0);

  const href = (p: number) => {
    const q = new URLSearchParams();
    if (filters.kind) q.set("kind", filters.kind);
    if (filters.surface) q.set("surface", filters.surface);
    if (filters.q) q.set("q", filters.q);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <form className="filters" role="search" action="/">
        <label>
          <span>Search</span>
          <input type="search" name="q" defaultValue={filters.q} placeholder="hooks, worktree, /compact…" />
        </label>
        <label>
          <span>Kind</span>
          <select name="kind" defaultValue={filters.kind ?? ""}>
            <option value="">All kinds</option>
            {CHANGE_KINDS.map((k) => (
              <option key={k} value={k}>
                {k[0].toUpperCase() + k.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Applies to</span>
          <select name="surface" defaultValue={filters.surface ?? ""}>
            <option value="">Everywhere</option>
            <option value="core">The CLI (no tag)</option>
            {surfaces.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Filter</button>
      </form>

      <p className="summary" aria-live="polite">
        {changes.toLocaleString("en-US")} changes in {releases.length.toLocaleString("en-US")} releases
        {page > 1 || pages > 1 ? ` · page ${page} of ${pages}` : ""}
        {(filters.kind || filters.surface || filters.q) && (
          <>
            {" · "}
            <Link href="/">Clear filters</Link>
          </>
        )}
      </p>

      {shown.map((r) => (
        <ReleaseCard key={r.version} release={r} />
      ))}
      {!shown.length && <p className="empty">No changes match.</p>}

      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          {page > 1 ? <Link href={href(page - 1)}>← Newer</Link> : <span />}
          {page < pages ? <Link href={href(page + 1)}>Older →</Link> : <span />}
        </nav>
      )}
    </>
  );
}

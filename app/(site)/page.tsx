import { draftMode } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { hasFilters, readFilters } from "@/lib/content";
import { getPage, getSurfaces, getVersions } from "@/lib/data";
import { CopyButton } from "@/components/CopyButton";
import { ReleaseCard } from "@/components/ReleaseCard";
import { KIND_LABEL, ORDER } from "@/lib/kinds";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main>
      <header className="intro">
        <div className="feed">
          <a href="/feed.xml">
            <b>RSS</b> Feed
          </a>
          <CopyButton icon="link" text="/feed.xml" done="Copied the feed URL">
            Copy feed URL
          </CopyButton>
        </div>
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
  const { isEnabled: draft } = await draftMode();
  const [{ releases: shown, page, pages, total, changes }, surfaces, [newest]] = await Promise.all([
    getPage(filters, Number(params.page) || 1, draft),
    getSurfaces(draft),
    getVersions(),
  ]);

  const href = (p: number, kind = filters.kind) => {
    const q = new URLSearchParams();
    if (kind) q.set("kind", kind);
    if (filters.surface) q.set("surface", filters.surface);
    if (filters.q) q.set("q", filters.q);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <nav className="kinds" aria-label="Kind">
        <Link href={href(1, null)} aria-current={!filters.kind ? "page" : undefined}>
          All
        </Link>
        {ORDER.filter((k) => k !== "other").map((k) => (
          <Link key={k} href={href(1, k)} className={`kind-${k}`} aria-current={filters.kind === k ? "page" : undefined}>
            {KIND_LABEL[k]}
          </Link>
        ))}
      </nav>
      <form className="filters" role="search" action="/">
        {filters.kind && <input type="hidden" name="kind" value={filters.kind} />}
        <label className="grow">
          <span className="sr-only">Search notes</span>
          <input type="search" name="q" defaultValue={filters.q} placeholder="Search notes: hooks, worktree, /compact…" />
        </label>
        <label>
          <span className="sr-only">Applies to</span>
          <select name="surface" defaultValue={filters.surface ?? ""}>
            <option value="">Applies to: everywhere</option>
            <option value="core">The CLI (no tag)</option>
            {surfaces.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Search</button>
      </form>

      <p className="summary" aria-live="polite">
        {changes.toLocaleString("en-US")} changes in {total.toLocaleString("en-US")} releases
        {page > 1 || pages > 1 ? ` · page ${page} of ${pages}` : ""}
        {hasFilters(filters) && (
          <>
            {" · "}
            <Link href="/">Clear filters</Link>
          </>
        )}
      </p>

      {shown.map((r) => (
        <ReleaseCard key={r.version} release={r} fold={!hasFilters(filters)} latest={r.version === newest} />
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

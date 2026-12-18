import { draftMode } from "next/headers";
import { Suspense } from "react";
import { hasFilters, NO_FILTERS, readFilters } from "@/lib/content";
import { getPage, getToolbarData, getVersions } from "@/lib/data";
import { CopyButton } from "@/components/CopyButton";
import { ListError, NavLink, NavProvider, Results } from "@/components/Nav";
import { ListPlaceholder } from "@/components/Placeholder";
import { ReleaseCard } from "@/components/ReleaseCard";
import { Toolbar } from "@/components/Toolbar";
import { listHref } from "@/lib/kinds";

type Params = PageProps<"/">["searchParams"];

/**
 * The list of releases. The intro is static. The toolbar renders as soon as the URL is read, so search works
 * before any data arrives; its counts and surfaces fill in after. The releases stream in last, behind
 * placeholders in their own shape.
 */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main>
      <header className="intro">
        <div className="feed">
          <a href="/feed.xml" className="sub small">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M3 3a10 10 0 0110 10M3 7a6 6 0 016 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="3.8" cy="12.2" r="1.3" fill="currentColor" />
            </svg>
            RSS feed
          </a>
          <CopyButton icon="link" text="/feed.xml" done="Copied the feed URL" className="sub small">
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
      <NavProvider>
        <Suspense fallback={<Toolbar filters={NO_FILTERS} data={null} known={false} />}>
          <FilterBar searchParams={searchParams} />
        </Suspense>
        <Results>
          <ListError>
            <Suspense fallback={<ListPlaceholder />}>
              <List searchParams={searchParams} />
            </Suspense>
          </ListError>
        </Results>
      </NavProvider>
    </main>
  );
}

async function FilterBar({ searchParams }: { searchParams: Params }) {
  const filters = readFilters(await searchParams);
  const { isEnabled: draft } = await draftMode();
  return <Toolbar filters={filters} data={getToolbarData(filters, draft)} />;
}

async function List({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const filters = readFilters(params);
  const { isEnabled: draft } = await draftMode();
  const [{ releases: shown, page, pages, total, changes }, [newest]] = await Promise.all([
    getPage(filters, Number(params.page) || 1, draft),
    getVersions(),
  ]);
  const n = (v: number) => v.toLocaleString("en-US");

  return (
    <>
      <p className="summary" aria-live="polite">
        {n(changes)} {changes === 1 ? "change" : "changes"} in {n(total)} {total === 1 ? "release" : "releases"}
        {pages > 1 ? ` · page ${page} of ${pages}` : ""}
        {hasFilters(filters) && (
          <>
            {" · "}
            <NavLink href="/">Clear filters</NavLink>
          </>
        )}
      </p>

      {shown.map((r) => (
        <ReleaseCard key={r.version} release={r} fold={!hasFilters(filters)} latest={r.version === newest} />
      ))}
      {!shown.length && (
        <div className="empty">
          <p>No changes match these filters.</p>
          <NavLink href="/" className="sub">
            Clear filters
          </NavLink>
        </div>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          {page > 1 ? (
            <NavLink href={listHref(filters, {}, page - 1)} className="sub">
              ← Newer
            </NavLink>
          ) : (
            <span />
          )}
          <span className="pageof">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <NavLink href={listHref(filters, {}, page + 1)} className="sub">
              Older →
            </NavLink>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

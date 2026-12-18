import { draftMode } from "next/headers";
import { Suspense } from "react";
import { hasFilters, readFilters } from "@/lib/content";
import { getCounts, getPage, getSurfaces, getVersions } from "@/lib/data";
import { CopyButton } from "@/components/CopyButton";
import { NavLink, NavProvider, Results, SearchForm } from "@/components/Nav";
import { ListPlaceholder } from "@/components/Placeholder";
import { ReleaseCard } from "@/components/ReleaseCard";
import { Toolbar } from "@/components/Toolbar";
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
          An independent study: Claude Code&apos;s public changelog, modeled and
          served from a headless CMS. The notes come from the{" "}
          <a href="https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md">
            CHANGELOG.md
          </a>{" "}
          in anthropics/claude-code, and the dates from npm.
        </p>
      </header>
      <Suspense fallback={<ListPlaceholder />}>
        <NavProvider>
          <List searchParams={searchParams} />
        </NavProvider>
      </Suspense>
    </main>
  );
}

async function List({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const filters = readFilters(params);
  const { isEnabled: draft } = await draftMode();
  const [{ releases: shown, page, pages, total, changes }, surfaces, [newest]] =
    await Promise.all([
      getPage(filters, Number(params.page) || 1, draft),
      getSurfaces(draft),
      getVersions(),
    ]);
  const counts = await getCounts(
    filters,
    surfaces.map((s) => s.slug),
    draft,
  );
  const n = (v: number) => v.toLocaleString("en-US");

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
      <Toolbar>
        <nav className="kinds" aria-label="Kind">
          <NavLink
            href={href(1, null)}
            aria-current={!filters.kind ? "page" : undefined}
          >
            All <span className="n">{n(counts.all)}</span>
          </NavLink>
          {ORDER.map((k) => (
            <NavLink
              key={k}
              href={href(1, filters.kind === k ? null : k)}
              className={`kind-${k}`}
              aria-current={filters.kind === k ? "page" : undefined}
              data-empty={!counts.kinds[k] || undefined}
            >
              {KIND_LABEL[k]} <span className="n">{n(counts.kinds[k])}</span>
            </NavLink>
          ))}
        </nav>
        <SearchForm>
          {filters.kind && (
            <input type="hidden" name="kind" value={filters.kind} />
          )}
          <label className="grow">
            <span className="sr-only">Search notes</span>
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search notes: hooks, worktree, /compact…"
            />
          </label>
          <label>
            <span className="sr-only">Applies to</span>
            <select name="surface" defaultValue={filters.surface ?? ""}>
              <option value="">Applies to: everywhere ({n(counts.everywhere)})</option>
              <option value="core">
                The CLI (no tag) ({n(counts.surfaces.core ?? 0)})
              </option>
              {surfaces.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({n(counts.surfaces[s.slug] ?? 0)})
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Search</button>
        </SearchForm>
      </Toolbar>

      <Results>
        <p className="summary" aria-live="polite">
          {n(changes)} changes in {n(total)} releases
          {page > 1 || pages > 1 ? ` · page ${page} of ${pages}` : ""}
          {hasFilters(filters) && (
            <>
              {" · "}
              <NavLink href="/">Clear filters</NavLink>
            </>
          )}
        </p>

        {shown.map((r) => (
          <ReleaseCard
            key={r.version}
            release={r}
            fold={!hasFilters(filters)}
            latest={r.version === newest}
          />
        ))}
        {!shown.length && (
          <p className="empty">
            No changes match. <NavLink href="/">Clear filters</NavLink>
          </p>
        )}

        {pages > 1 && (
          <nav className="pager" aria-label="Pages">
            {page > 1 ? (
              <NavLink href={href(page - 1)}>← Newer</NavLink>
            ) : (
              <span />
            )}
            {page < pages ? (
              <NavLink href={href(page + 1)}>Older →</NavLink>
            ) : (
              <span />
            )}
          </nav>
        )}
      </Results>
    </>
  );
}

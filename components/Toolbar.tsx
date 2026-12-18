"use client";

import { Suspense, use, useEffect, useRef, useState } from "react";
import type { ChangeKind, Filters, Surface } from "@/lib/content/types";
import type { OptionCounts } from "@/lib/data";
import { KIND_LABEL, listHref, ORDER } from "@/lib/kinds";
import { KindLink, SearchForm } from "./Nav";
import { Select, type SelectOption } from "./Select";

export type ToolbarData = { counts: OptionCounts; surfaces: Surface[] };

const n = (v: number) => v.toLocaleString("en-US");

/**
 * The kind chips, search and "Applies to", stuck to the top of the page. It renders before any data: search works
 * at once, and the counts and the list of surfaces fill in when they arrive. Its height goes into --toolbar-h,
 * which the rails and scroll-padding read, measured again whenever the chips wrap.
 */
export function Toolbar({
  filters,
  data,
  known = true,
}: {
  filters: Filters;
  data: Promise<ToolbarData> | null;
  /** False in the page's first HTML, before the URL is read: no chip shows as chosen and the filter as loading. */
  known?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--toolbar-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    const onScroll = () => setStuck(el.getBoundingClientRect().top <= 0 && window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      root.style.removeProperty("--toolbar-h");
    };
  }, []);

  return (
    <div ref={ref} className={stuck ? "toolbar stuck" : "toolbar"}>
      <nav className="kinds" aria-label="Kind of change">
        {[null, ...ORDER].map((k) => (
          <KindLink
            key={k ?? "all"}
            kind={k}
            current={known ? filters.kind : undefined}
            href={listHref(filters, { kind: k && filters.kind === k ? null : k })}
            className={k ? `kind kind-${k}` : "kind"}
          >
            {k ? KIND_LABEL[k] : "All"}
            <Suspense fallback={<b className="n bone pending">0,000</b>}>
              <KindCount data={data} kind={k} />
            </Suspense>
          </KindLink>
        ))}
      </nav>
      <SearchForm>
        {filters.kind && <input type="hidden" name="kind" value={filters.kind} />}
        <label className="search">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search notes</span>
          <input type="search" name="q" defaultValue={filters.q} placeholder="Search notes: hooks, worktree, /compact" key={filters.q} />
        </label>
        <Suspense fallback={<SurfaceSelect filters={filters} pending known={known} />}>
          <SurfaceSelectReady filters={filters} data={data} />
        </Suspense>
        <button type="submit" className="sr-only">
          Search
        </button>
      </SearchForm>
    </div>
  );
}

function KindCount({ data, kind }: { data: Promise<ToolbarData> | null; kind: ChangeKind | null }) {
  if (!data) return <b className="n bone pending">0,000</b>;
  const { counts } = use(data);
  return <b className="n bone">{n(kind ? counts.kinds[kind] : counts.all)}</b>;
}

function SurfaceSelectReady({ filters, data }: { filters: Filters; data: Promise<ToolbarData> | null }) {
  if (!data) return <SurfaceSelect filters={filters} pending />;
  return <SurfaceSelect filters={filters} ready={use(data)} />;
}

function SurfaceSelect({
  filters,
  ready,
  pending = false,
  known = true,
}: {
  filters: Filters;
  ready?: ToolbarData;
  pending?: boolean;
  known?: boolean;
}) {
  const options: SelectOption[] = ready
    ? [
        { value: "", label: "Everywhere", count: ready.counts.everywhere },
        { value: "core", label: "The CLI", count: ready.counts.surfaces.core ?? 0 },
        ...ready.surfaces.map((s) => ({ value: s.slug, label: s.name, count: ready.counts.surfaces[s.slug] ?? 0 })),
      ]
    : [{ value: filters.surface ?? "", label: filters.surface || !known ? "Loading" : "Everywhere" }];
  return (
    <Select
      name="surface"
      label="Applies to"
      prefix="Applies to"
      options={options}
      value={filters.surface ?? ""}
      pending={pending}
      minWidth={280}
    />
  );
}

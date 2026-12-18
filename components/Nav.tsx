"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Component, createContext, use, useEffect, useRef, useState, useTransition } from "react";

type Go = (href: string, opts?: { replace?: boolean }) => void;
type Nav = { go: Go; target: URLSearchParams | null; reveal: number };
const NavContext = createContext<Nav>({ go: () => {}, target: null, reveal: 0 });

/** How long a change may take before the list turns into placeholders, as in the loading study. */
const GRACE_MS = 150;

/**
 * Filter, search and page changes run as one transition. For the first 150 ms the current list stays as it is,
 * so a fast answer never flashes; after that the list's own rows become placeholders in the same boxes, until the
 * new list arrives and fades in. The chosen filter shows as chosen at once. When the toolbar is stuck halfway
 * down, the new results start from their top.
 */
export function NavProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<URLSearchParams | null>(null);
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const go: Go = (href, opts) => {
    setTarget(new URL(href, location.href).searchParams);
    start(() => (opts?.replace ? router.replace(href, { scroll: false }) : router.push(href, { scroll: false })));
  };

  // When the change lands: a list that was showing placeholders fades in as a new element.
  const [wasPending, setWasPending] = useState(pending);
  if (wasPending !== pending) {
    setWasPending(pending);
    if (!pending) {
      setTarget(null);
      if (busy) setReveal((n) => n + 1);
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setBusy(true), GRACE_MS);
    return () => clearTimeout(t);
  }, [pending]);

  // Results that start above the stuck toolbar scroll so their top sits just under it.
  const landed = useRef(false);
  useEffect(() => {
    if (pending) {
      landed.current = true;
      return;
    }
    if (!landed.current) return;
    landed.current = false;
    const results = document.getElementById("results");
    const bar = root.current?.querySelector<HTMLElement>(".toolbar");
    if (results && bar && results.getBoundingClientRect().top < bar.offsetHeight) {
      window.scrollTo({ top: window.scrollY + results.getBoundingClientRect().top - bar.offsetHeight });
    }
  }, [pending]);

  return (
    <NavContext value={{ go, target: pending ? target : null, reveal }}>
      <div ref={root} className="list" aria-busy={busy || undefined}>
        {children}
      </div>
    </NavContext>
  );
}

/** The releases. A list that replaces placeholders is a new element, so it fades in once. */
export function Results({ children }: { children: React.ReactNode }) {
  const { reveal } = use(NavContext);
  return (
    <div id="results" key={reveal} className={reveal ? "results arrive" : "results"}>
      {children}
    </div>
  );
}

/** A link that changes the list. Modified clicks still open a new tab. */
export function NavLink({ replace, ...props }: React.ComponentProps<typeof Link> & { href: string; replace?: boolean }) {
  const { go } = use(NavContext);
  return (
    <Link
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(props.href, { replace });
      }}
    />
  );
}

/**
 * A kind chip. While its change is on the way it already reads as chosen. With `current` undefined (the URL not
 * read yet), no chip does.
 */
export function KindLink({
  kind,
  current,
  ...props
}: React.ComponentProps<typeof NavLink> & { kind: string | null; current: string | null | undefined }) {
  const { target } = use(NavContext);
  const chosen = target ? (target.get("kind") || null) === kind : current !== undefined && current === kind;
  return <NavLink {...props} aria-current={chosen ? "page" : undefined} />;
}

/**
 * The search and filters. Typing searches after a short pause, Enter searches at once, and changing "Applies to"
 * applies it. Without JavaScript it is a plain GET form to the same page.
 */
export function SearchForm({ children }: { children: React.ReactNode }) {
  const { go } = use(NavContext);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const form = useRef<HTMLFormElement>(null);

  const submit = (replace: boolean) => {
    clearTimeout(timer.current);
    const el = form.current;
    if (!el) return;
    const q = new URLSearchParams();
    for (const [k, v] of new FormData(el)) if (typeof v === "string" && v.trim()) q.set(k, v.trim());
    const s = q.toString();
    const href = s ? `/?${s}` : "/";
    if (href === location.pathname + location.search) return;
    go(href, { replace });
  };

  return (
    <form
      ref={form}
      className="filters"
      role="search"
      action="/"
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
      onInput={(e) => {
        if ((e.target as HTMLElement).tagName !== "INPUT") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => submit(true), 300);
      }}
      onChange={(e) => {
        if ((e.target as HTMLElement).tagName === "SELECT") submit(false);
      }}
    >
      {children}
    </form>
  );
}

/** Retries a failed read: refreshes the route, then shows the list again. */
export class ListError extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return <Retry onRetry={() => this.setState({ failed: false })} />;
  }
}

function Retry({ onRetry }: { onRetry: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="loadError" role="alert">
      <p>
        <strong>Couldn&apos;t load the releases.</strong> The content service didn&apos;t answer. Your search and filters
        are kept.
      </p>
      <button
        type="button"
        className="sub"
        disabled={pending}
        onClick={() =>
          start(() => {
            router.refresh();
            onRetry();
          })
        }
      >
        {pending ? "Retrying…" : "Try again"}
      </button>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useRef, useTransition } from "react";

type Navigate = (href: string) => void;
const NavContext = createContext<{ navigate: Navigate; pending: boolean }>({ navigate: () => {}, pending: false });

/**
 * Filter, search and page changes run as one transition, so the current list stays on screen until the next one
 * is ready. While it waits the list is marked busy; the CSS dims it only after 150 ms, so a fast answer never
 * flashes. When the toolbar is stuck halfway down, the new results start from their top.
 */
export function NavProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const wasPending = useRef(false);
  const navigate: Navigate = (href) => start(() => router.push(href, { scroll: false }));

  useEffect(() => {
    if (wasPending.current && !pending) {
      const results = document.getElementById("results");
      const bar = document.querySelector<HTMLElement>(".toolbar");
      if (results && bar && results.getBoundingClientRect().top < bar.offsetHeight) {
        window.scrollTo({ top: window.scrollY + results.getBoundingClientRect().top - bar.offsetHeight });
      }
    }
    wasPending.current = pending;
  }, [pending]);

  return <NavContext value={{ navigate, pending }}>{children}</NavContext>;
}

/** The list area; busy while a new list is on its way. */
export function Results({ children }: { children: React.ReactNode }) {
  const { pending } = use(NavContext);
  return (
    <div id="results" className="results" aria-busy={pending}>
      {children}
    </div>
  );
}

/** A link that changes the list. Modified clicks still open a new tab. */
export function NavLink(props: React.ComponentProps<typeof Link> & { href: string }) {
  const { navigate } = use(NavContext);
  return (
    <Link
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigate(props.href);
      }}
    />
  );
}

/** The search form. Without JavaScript it is a plain GET form to the same page. */
export function SearchForm({ children }: { children: React.ReactNode }) {
  const { navigate } = use(NavContext);
  return (
    <form
      className="filters"
      role="search"
      action="/"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams();
        for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === "string" && v.trim()) q.set(k, v.trim());
        const s = q.toString();
        navigate(s ? `/?${s}` : "/");
      }}
      onChange={(e) => {
        if ((e.target as HTMLElement).tagName === "SELECT") e.currentTarget.requestSubmit();
      }}
    >
      {children}
    </form>
  );
}

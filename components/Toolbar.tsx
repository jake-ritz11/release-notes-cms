"use client";

import { useEffect, useRef } from "react";

/**
 * The search and filters, stuck to the top of the page. Its height goes into --toolbar-h, which the rails and
 * scroll-padding read, and is measured again whenever the chips wrap onto another line.
 */
export function Toolbar({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--toolbar-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty("--toolbar-h");
    };
  }, []);
  return (
    <div ref={ref} className="toolbar">
      {children}
    </div>
  );
}

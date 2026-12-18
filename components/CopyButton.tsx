"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const noop = () => () => {};

/**
 * Copies text, then confirms in a toast for two seconds. The status region exists from mount, so screen
 * readers announce the text when it arrives.
 * The toast is portaled to the body: inside the sticky rail it would sit under the notes beside it.
 */
export function CopyButton({
  text,
  done,
  icon,
  className = "copy",
  children,
}: {
  text: string;
  done: string;
  icon: "link" | "doc";
  className?: string;
  children: React.ReactNode;
}) {
  const [toast, setToast] = useState<string | null>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);
  const copy = async () => {
    const value = text.startsWith("/") ? new URL(text, window.location.origin).href : text;
    try {
      await navigator.clipboard.writeText(value);
      setToast(done);
    } catch {
      setToast("Couldn't copy: the browser blocked the clipboard");
    }
  };
  return (
    <>
      <button type="button" className={className} onClick={copy}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {icon === "link" ? (
            <path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.5 2.5 0 013.5 3.5L10.5 8M9 11.5l-1.2 1.2a2.5 2.5 0 01-3.5-3.5L5.5 8" />
          ) : (
            <>
              <rect x="4.5" y="4.5" width="8" height="9" rx="1.5" />
              <path d="M3.5 10.5V3.5a1 1 0 011-1h6" />
            </>
          )}
        </svg>
        {children}
      </button>
      {mounted &&
        createPortal(
          <span className="toast" role="status" hidden={!toast}>
            {toast}
          </span>,
          document.body,
        )}
    </>
  );
}

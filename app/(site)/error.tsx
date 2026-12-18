"use client";

import Link from "next/link";

/** A failed read. The search and filters are in the URL, so Try again keeps them. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main>
      <div className="failed" role="alert">
        <h1>The release notes didn&apos;t load</h1>
        <p>The content service didn&apos;t answer. Your search and filters are kept.</p>
        <div className="failed-actions">
          <button type="button" onClick={() => retry()}>
            Try again
          </button>
          <Link href="/">Start over</Link>
        </div>
      </div>
    </main>
  );
}

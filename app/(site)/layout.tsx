import { draftMode } from "next/headers";
import { Suspense } from "react";
import { SanityPreview } from "@/components/SanityPreview";
import { sourceName } from "@/lib/content";
import type { Metadata } from "next";
import "./globals.css";

/** The feed link sits here, not in the root layout: inherited by the Studio route, it stops that route prerendering. */
export const metadata: Metadata = {
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: "Claude Code release notes" }] } },
};

/** Shown only in draft mode: the preview bar, and Sanity's click-to-edit overlays when Sanity is the source. */
async function DraftTools() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <>
      <div className="preview-bar" role="status">
        Previewing unpublished changes from {sourceName()}
        <form action="/api/draft-mode/disable" method="post">
          <button type="submit">Exit preview</button>
        </form>
      </div>
      {sourceName() === "sanity" && <SanityPreview />}
    </>
  );
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <DraftTools />
      </Suspense>
      {children}
      <footer className="foot">
        An independent study by Jake Ritz, not affiliated with Anthropic. The notes are Anthropic&apos;s, from their
        public changelog.
      </footer>
    </>
  );
}

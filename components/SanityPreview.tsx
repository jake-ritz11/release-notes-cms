"use client";

import { useRouter } from "next/navigation";
import { VisualEditing } from "next-sanity/visual-editing";

/**
 * Sanity's click-to-edit overlays, plus a refresh after each edit. Without Sanity Live, VisualEditing
 * leaves mutation refreshes to the app; re-rendering the server components picks up the draft.
 */
export function SanityPreview() {
  const router = useRouter();
  return (
    <VisualEditing
      refresh={() =>
        new Promise<void>((resolve) => {
          router.refresh();
          resolve();
        })
      }
    />
  );
}

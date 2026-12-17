"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Contentful's inspector mode (click a release to open its entry) and a refresh on each save. Contentful
 * autosaves every few seconds, so the page follows the editor without its own live-update wiring.
 */
export function ContentfulPreview({ locale }: { locale: string }) {
  const router = useRouter();
  useEffect(() => {
    ContentfulLivePreview.init({ locale, enableInspectorMode: true, enableLiveUpdates: false });
    return ContentfulLivePreview.subscribe("save", { callback: () => router.refresh() });
  }, [locale, router]);
  return null;
}

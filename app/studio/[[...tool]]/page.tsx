import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

export { metadata, viewport } from "next-sanity/studio";

/** The Sanity Studio, mounted in the site so Presentation previews the same origin. */
export default function StudioPage() {
  return <NextStudio config={config} />;
}

import { readFile } from "node:fs/promises";
import path from "node:path";
import { memorySource } from "./memory";
import type { ContentSource, Release } from "./types";

/** Reads data/releases.json, the parsed changelog. It is the baseline the CMS adapters are checked against. */
export function fileSource(): ContentSource {
  let cache: Promise<Release[]> | null = null;
  return memorySource("file", () =>
    (cache ??= readFile(path.join(process.cwd(), "data/releases.json"), "utf8").then(
      (text) => JSON.parse(text) as Release[],
    )),
  );
}

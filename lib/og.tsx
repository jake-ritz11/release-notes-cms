import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Release } from "@/lib/content";
import { formatDate, groupByKind, KIND_COLOR } from "@/lib/kinds";
import { SITE_TITLE } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

async function fonts() {
  const [sans, sansBold, mono, monoBold] = await Promise.all([
    font("geist-sans", "geist-sans-latin-400-normal.woff"),
    font("geist-sans", "geist-sans-latin-600-normal.woff"),
    font("geist-mono", "geist-mono-latin-500-normal.woff"),
    font("geist-mono", "geist-mono-latin-600-normal.woff"),
  ]);
  return [
    { name: "Geist", data: sans, weight: 400 as const },
    { name: "Geist", data: sansBold, weight: 600 as const },
    { name: "Geist Mono", data: mono, weight: 500 as const },
    { name: "Geist Mono", data: monoBold, weight: 600 as const },
  ];
}

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill="#1b1c20" />
      <rect x="7" y="8" width="18" height="3" rx="1.5" fill={KIND_COLOR.added} />
      <rect x="7" y="14.5" width="12" height="3" rx="1.5" fill={KIND_COLOR.improved} />
      <rect x="7" y="21" width="15" height="3" rx="1.5" fill={KIND_COLOR.fixed} />
    </svg>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "72px 80px",
        position: "relative",
        background: "#0b0b0c",
        color: "#ededef",
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -220,
          top: -300,
          width: 760,
          height: 760,
          borderRadius: 380,
          background: "radial-gradient(circle closest-side, rgba(154,168,255,0.2), rgba(11,11,12,0))",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Geist Mono", fontWeight: 500, fontSize: 24, letterSpacing: 2.4, color: "#8b8d94", textTransform: "uppercase" }}>
        <Mark size={36} />
        {SITE_TITLE}
      </div>
      {children}
    </div>
  );
}

/** A release's share image: its version, date, and the mix of its kinds of change. */
export async function releaseImage(release: Release) {
  const groups = groupByKind(release);
  return new ImageResponse(
    (
      <Frame>
        <div style={{ display: "flex", fontFamily: "Geist Mono", fontWeight: 600, fontSize: 150, letterSpacing: -6, lineHeight: 1, marginTop: 64 }}>
          {release.version}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#8b8d94", marginTop: 18 }}>
          {`${formatDate(release.date)} · ${release.changes.length} ${release.changes.length === 1 ? "change" : "changes"}`}
        </div>
        <div style={{ display: "flex", gap: 4, height: 14, marginTop: "auto", borderRadius: 99, overflow: "hidden" }}>
          {groups.map(([kind, c]) => (
            <div key={kind} style={{ flexGrow: c.length, background: KIND_COLOR[kind] }} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 30, marginTop: 24, fontSize: 24, color: "#8b8d94" }}>
          {groups.map(([kind, c]) => (
            <div key={kind} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: KIND_COLOR[kind], marginRight: 10 }} />
              <span style={{ fontFamily: "Geist Mono", fontWeight: 600, color: "#ededef", marginRight: 8 }}>{c.length}</span>
              {kind}
            </div>
          ))}
        </div>
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}

/** The site's share image. */
export async function siteImage(releases: number, changes: number) {
  return new ImageResponse(
    (
      <Frame>
        <div style={{ display: "flex", flexDirection: "column", fontWeight: 600, fontSize: 76, letterSpacing: -2.5, lineHeight: 1.08, marginTop: 80 }}>
          <span>Every Claude Code release,</span>
          <span style={{ color: "#8b8d94" }}>from a headless CMS.</span>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#8b8d94", marginTop: "auto" }}>
          {`${releases} releases · ${changes.toLocaleString("en-US")} changes · an independent study`}
        </div>
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}

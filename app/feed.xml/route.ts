import { getLatest } from "@/lib/data";
import { groupByKind, KIND_LABEL } from "@/lib/kinds";
import { SITE_TITLE, SITE_URL } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** RSS 2.0 for the newest 30 releases. Each item's description is the release's notes as HTML, grouped by kind. */
export async function GET() {
  const releases = await getLatest(30);
  const items = releases
    .map((r) => {
      const url = `${SITE_URL}/releases/${r.version}`;
      const html = groupByKind(r)
        .map(([kind, c]) => `<h3>${KIND_LABEL[kind]}</h3><ul>${c.map((x) => `<li>${esc(x.text)}</li>`).join("")}</ul>`)
        .join("");
      return `<item><title>${r.version}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${
        r.date ? `<pubDate>${new Date(r.date).toUTCString()}</pubDate>` : ""
      }<description>${esc(html)}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE_TITLE}</title><link>${SITE_URL}</link><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/><description>Claude Code's public changelog, served from a headless CMS. An independent study, not affiliated with Anthropic.</description><language>en-us</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

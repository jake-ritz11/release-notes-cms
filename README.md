# Claude Code release notes on a headless CMS

**Live:** https://release-notes-cms-plum.vercel.app

An independent study, not affiliated with Anthropic. Claude Code's public changelog
([CHANGELOG.md](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)) is parsed into structured
releases and changes, loaded into Sanity, and served by a Next.js site. The site can also read the parsed
file directly, which is how the CMS is checked.

## How it fits together

- `lib/content/types.ts`: the content model the site reads: a **release** (version, npm publish date) holding
  **changes** (kind, text, surface, cited issues, the version a regression came from).
- `lib/content/parse.ts`: CHANGELOG.md to that model. `npm run content:fetch` writes `data/releases.json`.
- `lib/content/index.ts`: picks the source with `CONTENT_SOURCE`. `file` reads `data/releases.json`, the
  baseline the Sanity adapter is checked against.
- `lib/data.ts`: cached reads, tagged `releases` so a CMS publish webhook can refresh them.

- Each release page has a generated share image (`opengraph-image.tsx`), `/feed.xml` is an RSS feed of the
  newest 30 releases, and each release can be copied as a link or as Markdown.

## Sanity

- `sanity/schemaTypes/`: a `release` document holds its `change` objects; `surface` is its own document. The
  changelog has about 12,500 changes, past the free plan's 10,000 documents, so a change is not a document.
- `sanity/source.ts`: the same reads in GROQ, filtering and counting inside the query.
- `/studio`: the Studio, with Presentation: the live site beside the editor, click a note to edit it.
- `npm run import:sanity` loads `data/releases.json`; `npm run parity -- sanity` checks 24 filter and page
  cases against the file baseline.
- Search matches the start of words split by the Unicode word rules (`Intl.Segmenter`), the way Sanity's
  text index splits them, so both sources return the same notes.

`.env.local` needs `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`
(viewer, for drafts), `SANITY_API_WRITE_TOKEN` (editor, for the import), `SANITY_REVALIDATE_SECRET` and
`CONTENT_SOURCE=sanity`.

On Vercel the site needs only `CONTENT_SOURCE`, `NEXT_PUBLIC_SANITY_PROJECT_ID` and
`NEXT_PUBLIC_SANITY_DATASET` to serve published content. Draft preview also needs `SANITY_API_READ_TOKEN`,
and the publish webhook needs `SANITY_REVALIDATE_SECRET`.

## Run it

```bash
npm install
npm run content:fetch   # optional: refresh data/releases.json from GitHub and npm
npm run dev
```

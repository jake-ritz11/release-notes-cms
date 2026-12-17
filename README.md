# Claude Code release notes on a headless CMS

An independent study, not affiliated with Anthropic. Claude Code's public changelog
([CHANGELOG.md](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)) is parsed into structured
releases and changes, loaded into a headless CMS, and served by a Next.js site that can read from any of them.

## How it fits together

- `lib/content/types.ts`: the content model the site reads: a **release** (version, npm publish date) holding
  **changes** (kind, text, surface, cited issues, the version a regression came from).
- `lib/content/parse.ts`: CHANGELOG.md to that model. `npm run content:fetch` writes `data/releases.json`.
- `lib/content/index.ts`: picks the source with `CONTENT_SOURCE`. `file` reads `data/releases.json`, the
  baseline each CMS adapter is checked against.
- `lib/data.ts`: cached reads, tagged `releases` so a CMS publish webhook can refresh them.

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

## Run it

```bash
npm install
npm run content:fetch   # optional: refresh data/releases.json from GitHub and npm
npm run dev
```

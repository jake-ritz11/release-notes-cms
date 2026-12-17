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

## Run it

```bash
npm install
npm run content:fetch   # optional: refresh data/releases.json from GitHub and npm
npm run dev
```

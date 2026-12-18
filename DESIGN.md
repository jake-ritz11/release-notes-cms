# Release notes design

Checked against [STANDARDS.md](https://github.com/jake-ritz11/ritz-interface-studies/blob/main/STANDARDS.md) in
ritz-interface-studies.

**Who it is for:** someone who uses Claude Code and wants to know what changed: in the newest release, in one
kind of change, or anywhere a word comes up.

**Screens:** the list (every release, newest first, with kind, surface and text filters and 12 releases a page)
and a release page (one release in full). The Studio at `/studio` is Sanity's own UI and is not covered here.

| # | Rule | Status | How, or why not |
| - | ---- | ------ | --------------- |
| 1 | A component lays out from its own width | met | Each release is a size container (`container: release / inline-size`). Under 560 px its rail stacks above the notes. The notes column is `minmax(0, 1fr)` with `overflow-wrap: anywhere`, so a long command wraps inside it. The toolbar is its own container too. |
| 2 | Decide what keeps the last 300 pixels | met | In a narrow release the version, date and counts stay on top; counts run in a row, the two copy actions sit side by side, and the notes keep the full width, indented past the timeline. In a narrow toolbar the kind chips stay on one line and scroll sideways so the search keeps its place. There is no draft state to survive a resize. |
| 3 | Keep the next action in reach | met | The kind chips, search and "Applies to" form one toolbar, `position: sticky; top: 0`. The rails stick below it (`top: calc(var(--toolbar-h) + 24px)`), and `scroll-padding-top` uses the same height so keyboard focus never lands under it. A ResizeObserver remeasures it when the chips wrap. Filtering halfway down starts the new list right under the toolbar. On a phone the toolbar is about 150 px. |
| 4 | Layouts hold still as content changes | met | `scrollbar-gutter: stable` on the page. The toolbar and summary keep their place when a filter empties the list. |
| 5 | A filter keeps the other choices in view | met | Each kind chip and each "Applies to" option shows how many changes it would give, counted with the other filters applied and that one replaced. Clicking the selected kind again goes back to all kinds. A kind with none is dimmed but can still be picked. No matches keeps the toolbar, with Clear filters. |
| 6 | A number shows what it is made of | met | The summary reads "N changes in M releases · page X of Y"; each release lists its count per kind. There are no percentages. |
| 7 | Show what moves when one thing changes | not used | Releases do not depend on each other. |
| 8 | Show the shape of what is coming | met | The first load shows placeholders in the shape of the toolbar and three releases, pulsing, still with reduced motion. Filter, search and page changes keep the current list on screen and mark it busy; it dims only after 150 ms, so a fast answer never flashes. The list, summary and counts come from one response, so a "0 changes" never shows early. A failed read shows an error with Try again; the search and filters are in the URL, so they survive. **Skipped:** the toolbar is not usable before the first response, because its values and counts come from it. |
| 9 | Say whether a save is a promise or a fact | met | Copying is the only action. The toast appears once the clipboard write has finished, and says so plainly if the browser refused. |
| 10 | Pick the curve for the job | met | The toast and the busy dim use 150 ms ease-out. Both, and the placeholder pulse, stop with reduced motion. |
| 11 | Motion can be interrupted | met | The toast is a transition with `@starting-style`, not enter and exit keyframes, so hiding it mid-entry turns back from where it is. |
| 12 | A menu grows from its trigger | skipped | "Applies to" is the browser's own select. It gives the phone's system picker and full keyboard support; the study's custom dropdown would have to rebuild both for one menu. Changing it applies at once. |
| 13 | The second tooltip comes at once | not used | No tooltips: every button has a visible label. |

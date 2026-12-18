# Release notes design

Checked against [STANDARDS.md](https://github.com/jake-ritz11/ritz-interface-studies/blob/main/STANDARDS.md) in
ritz-interface-studies.

**Who it is for:** someone who uses Claude Code and wants to know what changed: in the newest release, in one
kind of change, or anywhere a word comes up.

**Look:** the studies' tokens from `app.css`: paper and ink, one orange (`--hot`) for focus and the newest
release, Helvetica Neue with `ui-monospace` for versions and counts, light and dark from the system setting. The
six kinds use Summit's colors: added is its done green, improved its tag blue, changed its in-progress orange,
fixed its review purple, removed its rose, other its backlog gray. The share images keep Geist, since they embed
their fonts and Helvetica Neue can't be embedded.

**Screens:** the list (every release, newest first, with kind, surface and text filters and 12 releases a page)
and a release page (one release in full). The Studio at `/studio` is Sanity's own UI and is not covered here.

| # | Rule | Status | How, or why not |
| - | ---- | ------ | --------------- |
| 1 | A component lays out from its own width | met | Each release is a size container (`container: release / inline-size`). Under 560 px its rail stacks above the notes. The notes column is `minmax(0, 1fr)` with `overflow-wrap: anywhere`, so a long command wraps inside it. The toolbar is its own container too. |
| 2 | Decide what keeps the last 300 pixels | met | In a narrow release the version, date and counts stay on top; counts run in a row, the two copy actions sit side by side, and the notes keep the full width, indented past the timeline. In a narrow toolbar the kind chips stay on one line and scroll sideways so the search keeps its place. There is no draft state to survive a resize. |
| 3 | Keep the next action in reach | met | The kind chips, search and "Applies to" form one toolbar, `position: sticky; top: 0`. The rails stick below it (`top: calc(var(--toolbar-h) + 24px)`), and `scroll-padding-top` uses the same height so keyboard focus never lands under it. A ResizeObserver remeasures it when the chips wrap. Filtering halfway down starts the new list right under the toolbar. On a phone the toolbar is about 170 px. |
| 4 | Layouts hold still as content changes | met | `scrollbar-gutter: stable` on the page. The toolbar and summary keep their place when a filter empties the list. |
| 5 | A filter keeps the other choices in view | met | Each kind chip and each "Applies to" option shows how many changes it would give, counted with the other filters applied and that one replaced. Clicking the selected kind again goes back to all kinds. No matches keeps the toolbar, with Clear filters. |
| 6 | A number shows what it is made of | met | The summary reads "N changes in M releases · page X of Y"; each release lists its count per kind. There are no percentages. |
| 7 | Show what moves when one thing changes | not used | Releases do not depend on each other. |
| 8 | Show the shape of what is coming | met | The toolbar renders before any data, so search works at once; its counts show as placeholders and "Applies to" shows a spinner where its arrow goes until the surfaces arrive. The first load draws release cards with stand-in text as placeholders, so nothing moves when the real ones replace them. A filter, search or page change keeps the current list for 150 ms, so a fast answer never flashes; after that the list's own text turns into placeholders in the same boxes (one bar per line of a note), with the study's shimmer, and the new list fades in over 145 ms. The chosen kind shows as chosen at once. Typing searches after 300 ms. A failed read shows an error with Try again in place of the list, keeping the toolbar and the search. Shimmer and fade stop with reduced motion. |
| 9 | Say whether a save is a promise or a fact | met | Copying is the only action. The toast appears once the clipboard write has finished, and says so plainly if the browser refused. |
| 10 | Pick the curve for the job | met | The toast uses 150 ms on the studies' ease-out curve, the list's arrival 145 ms ease-out, the menu the study's own timings. All stop with reduced motion. |
| 11 | Motion can be interrupted | met | The toast is a transition with `@starting-style`, not enter and exit keyframes, so hiding it mid-entry turns back from where it is. The menu fades with transitions too, so reopening it while it closes reverses the same element. |
| 12 | A menu grows from its trigger | met | "Applies to" is the studies' dropdown (`select.js`) in React: a popover that grows from the trigger's corner, opens upward when there's more room above, and follows the trigger on scroll. Each option shows its count, the check stays on the chosen one while the highlight follows the pointer or the arrow keys, and Home, End and type-ahead work. A hidden native select holds the value, so the form works before JavaScript loads. Choosing applies at once. |
| 13 | The second tooltip comes at once | not used | No tooltips: every button has a visible label. |

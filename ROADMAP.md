# Scripture roadmap

Phases 3A–3C and 4A–4F are complete in the working tree. The development vault has the verified December 17 production build. Physical mobile verification is still open. The settings redesign is next.

This roadmap tracks planned work and decisions. [Technical debt](TECHNICAL-DEBT.md) records deferred work and compatibility constraints. Revisit overlapping entries as each phase lands. A partial extraction can leave useful work in the register.

## Phases

| Phase | Status | Finish when |
| --- | --- | --- |
| 1 · Development skills | Complete | Architecture and review skills are available. |
| 2 · Architecture audit | Complete | Nine candidates have been assessed and sequenced. |
| 3A · Shared passage lookup | Complete | The list and general lookup paths share verse selection and preserve their distinct failure behavior. |
| 3B · List source editing | Complete | List discovery, parsing and source edits can be tested without rendering a list. Existing edits, formatting, ordering and folding still work. |
| 3C · Legacy API alias | Complete | The sermon drafting command uses the canonical plugin ID. The short registry alias is retired. |
| 4A · Sidebar layout | Complete | The header, reading area and bottom toolbar persist across updates. Narrow layouts preserve readable text and usable touch targets. |
| 4B · Navigation | Complete | History restores reading position independently per sidebar. Sequential reading works without occupying history controls. |
| 4C · Reading preferences | Complete | Readers can adjust type size and verse numbers in place without changing other views. |
| 4D · Selection and copying | Complete | Native selection drives the toolbar. Clipboard output matches existing passage, callout and link formatting. |
| 4E · Add to list | Complete | Add inserts the selected reference or leaves the cursor ready for verse input in the intended editable list. Completed entries format and sort normally. |
| [4F · Combined review](thread://01a283e1-08ad-7ea0-b2bc-f3a5d83e5774) | Desktop verified | Review fixes passed automated checks and live development-vault tests. Physical mobile checks remain. |
| [5 · Settings redesign](thread://01a285ae-c176-7521-9e66-c297c3e3d4cb) | Planning | Audit all settings against live screenshots, research Obsidian guidance and other plugins, and propose labels, controls and task-based groups while preserving saved preferences. |
| 6 · Search and comparison | Explore | Validate search and translation comparison workflows before choosing an implementation. |

The [maintenance log](MAINTENANCE.md) records the post-review changes and verification. Check physical mobile behavior before release. The settings redesign is the next dedicated project.

## Maintenance decisions

### 3A · Shared passage lookup

- Characterize both paths before removing the duplicate loop in [the list renderer](src/scripture-list-renderer.ts). Share selection from loaded translation data with [verse lookup](src/verse-lookup.ts).
- A translation load returning no data currently raises an error in general lookup. The list path returns no verses and reports “Verses not found” for that entry. Preserve the distinction, including how thrown errors propagate.
- Test single verses, ranges with gaps, whole chapters, missing passages and translation failures. Preserve verse IDs, ordering, paragraph breaks and poetry. Leave reference detection, list presentation and public API behavior intact.

#### 3A follow-up · Reuse resolved book metadata

Completed in 4F. List entries use the book resolved by ID for testament and canonical order. Regression coverage includes two books sharing a title.

### 3B · List source editing

- Separate locating and editing a fenced `scriptureList` from rendering it. Cover multiple lists, similar fences and preservation of surrounding Markdown.
- Reuse the shared reference formatter. List syntax can add an explicit translation or highlighting to a formatted reference. Preserve both on existing entries.
- Phase 3B tested `John 3:` with the cursor outside the block. Rendering treated it as a chapter. That test did not exercise typing inside the block.

### 3C · Compatibility

The sermon skill, Ditto and Study Highlights use `app.plugins.plugins['obsidian-scripture'].api`. The short registry alias was removed. Scripture URIs and API methods remain unchanged. Obsidian owns chapter-note tab titles. Settings migration discards the obsolete title preference.

## Sidebar decisions

### Reading and selection

Keep the reference at the top. Use a fixed bottom toolbar with Lucide icons and labels where space permits. Keep Link and Add in the same physical positions so repeated actions stay predictable.

| Mode | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Reading | Back | Forward | Aa | Link | Add | More |
| Selected | Copy text | Copy callout | Copy reference | Link | Add | Clear |

- Preserve native selection and mobile selection handles. Show the selected verse range above the toolbar. Use a short horizontal slide for the changing controls and respect reduced motion.
- Resolve partial text selections to the complete verses touched. Copy text and callout use those verses. Copy reference outputs the plain reference. Link copies the selected passage wikilink or, without a selection, the open chapter wikilink. Use the same rules as Insert link.
- Verify selection survives tapping an action, including on mobile. Check narrow panes, large text and the on-screen keyboard before settling the layout.

### Navigation and display

- Back and Forward follow jumps, including jumps between verses in one chapter. Restore the translation and scroll anchor. A new jump after Back clears forward history. Changing translation updates the current entry.
- Put labeled previous and next chapter links above the passage and after the final verse, before any extra scrolling space.
- Aa opens a granular 75–200% slider relative to the Style Settings size. Preview changes live, remember the local preference and offer reset. Verse numbers inherit the global setting until overridden for that sidebar with none, first or all.

### Adding to the current note

- Target the first valid existing `scriptureList` in the current editable Markdown note. Recheck the target at insertion. Disable Add and explain why if the note is ambiguous, unavailable, in Reading view or lacks a list. Never create a list or switch editing modes.
- Ignore literal list examples inside larger fences. Test that stored references still resolve independently when display settings omit the book name.
- With a selection, add the plain verse reference. Omit the sidebar translation so the list uses its default.
- Without a selection, focus the editor and insert `Book Chapter:` on a new line with the cursor immediately after the colon. Prefer one editor transaction for insertion and cursor placement. Leave Vim mode alone.
- In Live Preview with automatic formatting and sorting enabled, use Add to insert `John 3:`. Verify the cursor stays after the colon inside the editable block, type `16–18`, then leave the block and verify normal formatting and ordering of the completed range. Only add special handling if this flow reproduces a failure.

## Phase handoff

Record the outcome, checks run, open questions and next dependency after each phase. Follow [AGENTS.md](AGENTS.md) for verification and repository operations. For code changes run `npm run check` and exercise affected Obsidian interactions in the development vault. Keep live vault data and local build artifacts out of the repository.

- [Planning and coordination](thread://01a28136-6dd8-7363-a153-3fc7b3686394)
- [Phase 2 audit and visual report](thread://01a28257-ea9b-7250-9678-b8d080b39e64) · Read-only review. Proposed regression cases still need implementation.
- [Phase 3A shared passage lookup](thread://01a2826b-20ec-7803-b020-33d2c4de7414) · Both paths now use `selectVerses` and handle translation failures separately. `npm run check` passed with 147 tests. Batch callouts and rendered list rows matched before and after in the development vault. The metadata follow-up landed in 4F.
- [Phase 3B list source editing](thread://01a28273-a8cb-7582-a478-0a980008f336) · Completed with 170 passing tests and 576 matching before/after cases. Reading view Edit failed at this stage and was repaired during maintenance. Sidebar Add must stay editor-only.
- **4A** · Persistent header, scroll pane and responsive bottom controls. Clipboard opening lives under More. `npm run check` passed (170 tests). In the test vault John 3 → 4 kept all three elements. At 240, 320 and 470 px wide with 2× text, focused input and 280 px height the toolbar fit and controls measured at least 44 px. Physical keyboard and mobile checks remain. Next, 4B navigation.
- **4B** · Each open sidebar has its own Back and Forward stacks. Chapter links appear at both ends before the spacer. `npm run check` passed (172 tests). In two test panes checked independent stacks, John 21 → Acts 1 links, same-chapter input jumps, exact offset restoration, CSB → NET and a new jump after Back. An inactive window delayed animation frames, so restoration now runs at the first measurable layout. History lasts for the open view. Next, 4C reading preferences.
- **4C** · Aa previews 75–200% in 1% steps with reset. Verse numbers inherit or override per view. `npm run check` passed (173 tests). Verified two panes, 15/40/27.4 px at 75/200/137% of 20 px, verse modes, reset and inheritance. Reload now waits for scrollable layout and restored John 3:16 at 137%. Next, 4D native selection.
- **4D** · Native selection drives six slots with a reduced-motion fallback. `npm run check` passed (175 tests). Checked partial, reverse and boundary selections, clear, full text/callout parity with Insert defaults, plain ranges and chapter/verse links at the clipboard write boundary. Mouse and emulated mobile taps preserved selection in a focused window. Physical iOS handles, keyboard and OS clipboard permissions remain unverified. Next, 4E editor-only Add.
- **4E** · Add targets the first real list in the current editable Markdown pane, with live checks before focus and writing. Stored verse-only formats retain full book names. `npm run check` passed (181 tests). Verified missing lists, larger fences, changed note mid-click, Reading view refusal and a selected NET range without a suffix. Live Preview reproduced premature sorting when Add focused after inserting. Focusing first kept `John 3:` at column 7 in one transaction. Typed `16–18`, exited and confirmed `Jhn 3:16–18` sorted between Genesis and Romans with both options enabled. No formatter exception or mode switch. Device checks from 4D remain. Settings redesign and 3C stay separate.
- **4E verification** · Repeated the complete 4E typing sequence on desktop and with mobile touch emulation. Activating the note before focus exposes the caret behind the mobile drawer. Selected Add keeps the drawer and native selection open. With both list formats set to chapter and verse, the table displayed `3:16–18`, the source retained `John 3:16–18` and all rows resolved. Also exercised plain text, callout and link insertion, clipboard opening, validation, list editing, pasting, folding and copying. Restored test settings and removed temporary notes. No new Obsidian errors. Before release, check native selection handles, clipboard access and the software keyboard on a physical mobile device.
- **4F** · 212 tests passed. Fixes cover indexed list targeting, indentation, stale paste, editor focus and selection changes, book identity, missing range endpoints, single-chapter links and preference keyboard access. The targeting tests simulate Obsidian section metadata. Live verification followed during maintenance.
- **December 17 maintenance** · `npm run check` passed with 230 tests. Obsidian 1.15.1 verified live indexing, undo, duplicate and indented lists, comments, prompt completion and sorting, Reading view Edit/Add, clipboard integration, chapter switching, display cleanup and insertion cancellation. Touch at 320 px and editor focus were emulated. See [MAINTENANCE.md](MAINTENANCE.md) for limitations and the intermittent layout warning.

# Scripture maintenance · December 17

## Handoff

- 12:45 Central · One-time continuation complete. No further run scheduled by this task. Work in this checkout only. All 3A–4F work is uncommitted. No Git operations that change state, releases, main-vault edits or Graphify regeneration.
- Test the existing interfaces for list editing, sidebar Add, lookup and public API behavior. Use the symlinked test vault only. Preserve prior notes, settings, selection and clipboard. Physical device checks remain separate.
- Outcome · Desktop, mobile emulation and alternate-theme comparisons complete. See the final entry for remaining checks. Keep settings redesign and compatibility breaks separate.

## 09:40 · 4F baseline

- Built and reloaded in the development vault. All 212 tests, lint and build passed. Sidebar Add skipped HTML and Obsidian comments, targeted the first of two equal lists and preserved two-space indentation. Obsidian indexed a nested container as a list only, so Add safely declined it. A fresh file initially stayed disabled after indexing. Investigate metadata events.
- Live Preview with both formatting options on kept the focused Luke 2: prompt at column 7. Completing 16–18 then leaving the block sorted it between Genesis and Romans. Reading view correctly disabled sidebar Add. The rendered list's own Edit button reproduced the internal setMode crash. Temporary fixture Release Smoke/maintenance-4f-7f0a29.md, original tab Test/Scripture link routing.md. Remove only this fixture after verification.
- 4F already reuses canonical book metadata. Extended the duplicate-title regression test to cover ordering and testament grouping. 41 targeted tests passed.

## 09:44 · Work in progress

- Extracted the public API and Scripture note resolution from main.ts. Public API tests passed before and after extraction. Live CSB note resolution returned John 3.md with anchor 16. A batch containing a missing verse returned success, failure, success as expected.
- Extracted editor and clipboard effects from list rendering. Replaced the broken mode cast with awaited leaf.setViewState. Live rendered Edit and Add now switch to source and position the cursor. Reloaded only the development vault to clear the orphaned view from reproducing the original crash.
- Traced startup Add waiting to an editor-change without a corresponding metadata event. Added a guarded cached-read check and regression tests. Repeat on final build. Settings rule cleanup next.

## 09:45 · Verification and settings

- Development vault reload exposed two startup event orders. Both are now covered. The cached-read check runs only on an editor's first change, and a later event invalidates the read. Add enabled after reload. Both list controls focused the correct line in the foreground window. Sidebar Add remained disabled in Reading view.
- Translation form moved to its own module. One add/edit/remove path now preserves renamed primary and sidebar preferences, reuses note eligibility and keeps the form open on failed validation. Full check passed at 220 tests before the second startup case. Further release-workflow and final verification work pending.

## 09:48 · Release and title maintenance

- One publishing job in release.yaml now handles manual and tagged builds. Added tag, manifest, package, lockfile and versions.json checks, asset checks and GitHub provenance. Manual bumps validate before atomic branch/tag push. No remote operations run. Checked both workflows with actionlint and exercised the version step in a disposable directory (automatic patch, explicit prerelease, invalid input and tag mismatch).
- Reproduced a retained title on a replaced view. A single ownership map now restores the original property or prototype and avoids clobbering later overrides. Obsidian still lacks a public leaf title setter.
- Full check passed with 222 tests. Repeating live tests on this build.

## 12:33 Central · One-time continuation

- Previous work idle. Resuming the same checkout and the documented 7f0a29 fixture. The symlink points at this checkout. Test vault runs Obsidian 1.15.1. Persisted sidebar state says CSB John 3, live sidebar is on Luke 2 from the smoke run.
- Existing test interfaces cover list edits, lookup, sidebar Add, translation changes, titles and API behavior. Use live UI for focus, reload lifecycle and modal checks. Graphify predates several extractions, so verify callers in source. Checking stale targets, range cost, pending refreshes and double submissions.

## 12:36 · Insert, settings and lifecycle

- Reproduced double insertion, insertion after Cancel and a stale John 3 (CSB) tab title after unloading during startup. Consolidated the two insertion commands and replaced positional options with a shared modal mode. Delayed results now check the current input. Startup and view timers are cancelled on unload.
- Double-clicking Add previously submitted validation twice. The button now disables during submission, re-enables on invalid input and ignores a cancelled validation. New case-insensitive name conflicts are refused. The existing translations are unchanged.
- Check passed with 223 tests. Live retest showed one callout on double-click, unchanged text on Cancel, normal callout/plain/link output, and no title override after unloading. A stale rendered hint could still target a commented example. Added a regression test and checked the fix against the source and Add suites.

## 12:39 · Lookup and editor state

- Shared lookup now scans stored verses and orders them without mutating the cached chapter. The former numeric loop missed whole chapters stored out of order. A failing API test also reproduced a stale translation load after a settings change. In-flight reads are shared and clearing the cache detaches them.
- Switching a Bible pane to an ordinary note retained the verse-hiding class on all four containers. The live retest cleared all four, restored frontmatter classes during cleanup and exercised first, none and all.
- Reproduced sidebar Add waiting indefinitely after undo before autosave. Compare the current CodeMirror document with the last verified document after typing settles. Metadata changes invalidate the snapshot. Also retained the refusal of duplicate code metadata in the rendered-hint fix.

## 12:45 Central · Final verification

- The first metadata guard prevented automatic formatting while Obsidian still reported the old closing line. Added a failing test, allowed a moved closer when the live body and opening match, then rebuilt and reloaded. `npm run check` passed lint, 230 tests in 26 files, strict TypeScript and production bundling. Local release verification for 0.12.0, actionlint and whitespace checks passed. No remote actions.
- In test-vault on Obsidian 1.15.1, Add recovered after undo before save. With formatting and sorting enabled, the caret stayed after `Luke 2:` at column 7. Completing 16–18 sorted the range between Genesis and Romans. HTML and Obsidian comments were skipped, the first of two identical lists retained its two-space indent, and a partial selection added the full range with no suffix.
- Reading view disabled sidebar Add. The list's own Edit and Add returned to the intended source lines. Checked paste, fold, copy, keyboard access to preferences, clipboard note opening, CSB to NLT via JHN.003, tab titles, all three verse displays, all five translation files, duplicate-name refusal, batch callouts and the alias. Confirmed normal, plain and link insertion, double-click and Cancel. Clipboard calls were intercepted and restored. No OS clipboard contents were replaced.
- Used desktop focus emulation and emulated touch in a 320 px pane. The toolbar fit, Add measured 53 by 44 px and the prompt received focus. Physical selection handles, software keyboard and clipboard permission checks remain. No captured Obsidian errors. A CodeMirror measure-loop warning occurred during several anchored opens, including a direct workspace open. It stopped recurring on later enabled runs. No CSS changes based on this inconclusive result.
- Restored the routing tab, its retained selection, live Luke 2 sidebar, saved John 3 preference and temporary overrides. Removed only the documented 7f0a29 note. No main-vault edits, staging, commits, tags, pushes, releases, CI or Graphify regeneration. The module inventory and debt register now reflect the working tree.

## 13:56 Central · Theme checks

- Read the noon handoff and continued its open theme checks. Compared Live Preview and Reading view on John 3 plus the Luke 2 sidebar. Removing all priority flags at once changed hidden headings and verse visibility. Kept the heading rule, increased specificity for the sidebar and grouped duplicate declarations.
- Compared old and new computed styles and visibility in first, none and all modes. Minimal, PLN and Rose Pine Minimal matched in all 18 desktop combinations. Restored Minimal and the routing note. Mobile emulation and release failure checks follow.

## 13:59 Central · Final handoff

- All 18 mobile-emulation theme combinations also matched. Across 36 John 3 comparisons the sampled visibility, positioning, gutters, text alignment, font size and color agreed. Removed five CSS priority flags and grouped overlapping rules. The hidden chapter headings and two Note Toolbar padding overrides retain priority. No physical device testing.
- Fixed redundant workspace save requests from repeated unchanged title refreshes. The new test failed before the change. Live repeated refreshes displayed John 3 (CSB), John 3 and John 3 (CSB) for always, never and always. Restored the original title mode.
- Updated the public API example to the canonical plugin ID. Kept the runtime alias pending migration of the external sermon command. Documented release entry points and retry behavior in CONTRIBUTING.md.
- Final npm run check passed lint, 231 tests across 26 files, type checking and production bundling. Reloaded in test-vault. Actionlint, local release checks for 0.12.0 and git diff --check passed. Ten invalid fixtures failed as expected, covering metadata drift, tag disagreement, empty or missing assets and inline maps. No hosted workflow ran.
- Restored Minimal, desktop mode, the original three Markdown tabs, routing-note selection, live Luke 2 reading position and saved John 3 preference. Mobile workspace restored to the example sermon. No final Obsidian errors. The one-time continuation has finished.
- Psalm 23 matched across 18 additional desktop combinations, bringing the total to 54. Note Toolbar is disabled in this vault. Its CSS overrides remain unchanged.
- Remaining work · Physical mobile checks, callout and Note Toolbar fixtures, investigation of the intermittent CodeMirror warning if reproducible, and hosted release verification when authorized. Keep Phase 3C and Phase 5 separate. Do not regenerate Graphify before an authorized source commit.

## 14:11 Central · Native chapter titles and Phase 3C

- Removed the chapter title manager, its listeners, title-specific utilities and dropdown. Migration removes the retired preference. The test vault's persisted settings differ only by that key after restoring the sidebar preference.
- Migrated the sermon skill's draft command to the canonical plugin ID and removed the legacy registry entry. Ditto and Study Highlights already use the canonical ID. The disposable testing note was left alone. Existing URI handlers and public API methods remain.
- Full check passed with 230 tests in 25 files. Two title override tests left with the feature and one migration test was added. After a development-vault reload, CSB and NLT both showed John 3 with notes temporarily enabled for both translations. Verse display worked in both panes. All three sermon sample callouts resolved through the canonical key. No legacy entry or title setting remained. Restored the original panes, selection and translation settings. No captured errors or release activity.

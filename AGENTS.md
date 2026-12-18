# AGENTS.md

Instructions for agents working on the Scripture Obsidian plugin.

## Project

- TypeScript Obsidian community plugin targeting desktop and mobile.
- Source entrypoint: `src/main.ts`; esbuild writes the ignored root `main.js` bundle.
- Minimum Obsidian 1.15.1 (the latest public release) on desktop and mobile. Verify against the current public app. Older versions do not need compatibility work or testing. Raise the minimum when a newer public release is needed; 1.16 is early access only as of December 2026.
- Package manager: npm.
- Upstream sample-plugin changes are references to port selectively, not a branch to merge wholesale.

## Commands

```sh
npm install       # update dependencies and lockfile
npm run dev       # watch build
npm run lint      # ESLint plus Obsidian-specific rules
npm run test      # Vitest suite
npm run build     # strict type-check and production bundle
npm run check     # lint, tests, and build
```

Run `npm run check` after code changes. Do not commit, stage, push, tag, or release unless the user explicitly requests that Git operation.

## Architecture

- `src/main.ts` owns lifecycle, commands, settings persistence, sidebar coordination and URI registration. It creates the public API in `src/scripture-api.ts`. Note resolution and opening live in `src/scripture-notes.ts`.
- `src/bible-data-loader.ts` shares pending and completed translation reads. Validation goes through `src/bible-data-validation.ts`. `src/verse-lookup.ts` selects the book and verses for both general and list lookup. Keep their distinct missing-translation behavior.
- `src/modal.ts` handles passage and link insertion, preview and cancellation. `src/callout-formatter.ts`, `src/reference-format.ts` and `src/scripture-link.ts` format output and choose link targets.
- The `scripture-list-*` modules separate parsing, lookup, normalization and source edit planning from editor transactions, clipboard I/O and table rendering. The renderer owns fold state. Rendered Edit and Add can switch to source with `leaf.setViewState`.
- `src/scripture-sidebar-view.ts` owns a pane. The `sidebar-*` modules handle history, selection, preferences, controls, copying, scroll spacing and Add. Only sidebar Add requires an already editable, indexed note. It rechecks the document, target and selection before writing.
- `src/bible-note-utils.ts` identifies chapter notes. Obsidian owns tab titles. The verse display manager restores its classes on view changes and unload. The chapter navigator matches frontmatter IDs across translations.
- `src/settings-definitions.ts` builds the declarative settings definitions (pure). `src/settings.ts` is the tab (`getSettingDefinitions`/`setControlValue`, session-only translation problems). `src/translation-modal.ts` and `src/confirm-modal.ts` own the translation dialog and its confirmation. `src/translation-settings.ts` applies translation changes and preserves defaults. `src/settings-migrations.ts` holds the v2 whitelist migration. Shared contracts live in `src/types.ts`.

## Architecture and refactoring workflow

For architecture reviews and refactors, start with steps 1 and 2. Continue through the implementation steps only when changes are in scope.

1. Use the `graphify` skill to query the existing map before editing. Run `graphify query "<symbol or question>"` for each relevant entry point to identify callers, dependencies and affected features. Query similarly named implementations separately.
2. Check those relationships against the current source and tests. The map can lag behind local changes or miss callers. Trace each caller's behavior for missing data, errors and side effects. If the map is unavailable, use source search and report the gap.
3. Use the `tdd` skill. Add characterization tests for uncovered behavior and run them against the original implementation before refactoring. For intentional behavior changes, first demonstrate the failing case.
4. Use the `codebase-design` skill to make the smallest refactor that solves the problem. Preserve caller-specific behavior unless a change was agreed.
5. Use the `review-and-simplify-changes` skill on the diff. Run `npm run check` and smoke-test affected integrations as described under Testing.
6. Refresh Graphify after an authorized source commit, following Release and repository hygiene below. Leave generated artifacts alone during exploration and uncommitted work.

## Compatibility contracts

- Never rename released command IDs.
- Settings follow schema v2 (`settingsVersion`). Change keys only with a migration in `src/settings-migrations.ts`. `defaultTranslation`, `linkPathFormat` and translation `name`/`notesDirectory`/`availableAsNotes` are read by other tools and should keep their names. Other tools should use API contract version 2 instead of `data.json`.
- Preserve callout Markdown, `scriptureList` syntax, URI parameters, and `ScriptureAPI` methods unless the user approves a breaking change.
- Expose the API only through `app.plugins.plugins['obsidian-scripture'].api`. Keep the existing Scripture URI handlers independent of the registry key.
- Translation data and note directories are vault-relative paths; normalize them before access.
- Chapter-note translation switching relies on frontmatter IDs such as `JHN.003`.

## Coding conventions

- Use strict TypeScript. Prefer `unknown` plus validation to `any`.
- Keep data transformation and formatting pure; isolate Obsidian, DOM, clipboard, and vault effects at boundaries.
- Use injected `App` references, supported workspace helpers, `Vault` APIs, and `register*` cleanup helpers.
- Never use `innerHTML` with variable data. Use `setText`, `textContent`, or DOM helpers.
- Put static presentation in plugin-prefixed CSS classes rather than inline styles.
- Use sentence case for UI text and stable, action-oriented command names.
- Routine debug output does not belong in production. Keep concise error logging where it helps diagnose a failed operation.
- Preserve the short view-loading delays unless replacing them with a verified lifecycle-safe mechanism.
- Do not introduce Ramda or another utility dependency merely to imitate an old convention; use native TypeScript when it is clearer.

## Testing

- Add focused unit tests for pure parsing, formatting, and migration changes.
- For DOM or Obsidian integration changes, run the automated suite and smoke-test the affected flow in a development vault.
- Important smoke paths: both insertion modes, clipboard opening, chapter translation switching, verse-number modes, translation validation, and `scriptureList` editing/pasting/folding/copying.

## Release and repository hygiene

- Required release assets are `main.js`, `manifest.json`, and `styles.css`.
- Production builds must not contain inline source maps.
- Keep `package.json`, `package-lock.json`, `manifest.json`, and `versions.json` version metadata consistent.
- When the user has authorized committing changes that materially affect code or architecture documentation, commit the source changes first, then run `graphify update .` against that committed state. Validate the generated artifacts and commit the durable Graphify output in an immediately following `Update generated Graphify map` commit. Push both commits before creating a release. The post-commit hook covers code-only AST refreshes; run the update manually when documentation changes require semantic extraction.
- Always start authorized releases with GitHub CLI, even when a GitHub connector is available. From the repository root, run `gh workflow run manual-release.yaml --ref master -f version=<version> -f prerelease=false`. Replace `<version>` with the unprefixed version, set `prerelease=true` for prereleases, and supply `-f release_notes="..."` for custom notes.
- Let the workflow create the version commit, tag and release. Watch it with `gh run watch <run-id> --exit-status`, then fetch, fast-forward local `master` and verify the published assets.
- After a stable GitHub release succeeds and its assets are verified, update the BRAT-managed Scripture deployment in the main vault:

  ```sh
  obsidian vault="Obsidian" dev:debug on
  obsidian vault="Obsidian" eval code='(async()=>{const brat=app.plugins.getPlugin("obsidian42-brat");if(!brat)throw new Error("BRAT is not enabled");return await brat.betaPlugins.updatePlugin("der-bingle/obsidian-scripture",false,true,false)})()'
  obsidian vault="Obsidian" eval code='app.plugins.getPlugin("obsidian-scripture")?.manifest.version'
  obsidian vault="Obsidian" dev:errors
  ```

  The release is complete only when the reported main-vault version matches the GitHub release and Obsidian reports no plugin errors.
- Commit durable Graphify artifacts such as `graph.json`, `GRAPH_REPORT.md`, `graph.html`, and tracked cache or snapshot files. Do not commit machine-local Graphify state such as `graphify-out/cost.json`, `graphify-out/**/manifest.json`, `graphify-out/.graphify_python`, `graphify-out/.graphify_root`, or `graphify-out/cache/stat-index.json`.
- Do not commit local `data.json`, translation corpora, generated bundles, archives, or dependency directories.
- Consult `TECHNICAL-DEBT.md` before broad refactors; it records intentionally deferred work rather than accidental omissions.

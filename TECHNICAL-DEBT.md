# Technical debt

Reviewed December 17, 2026. [AGENTS.md](AGENTS.md) describes the current modules. [MAINTENANCE.md](MAINTENANCE.md) records the verification results for the uncommitted changes.

## Upstream baseline

The Obsidian sample plugin was reviewed through upstream commit `f8667ce` (`feat: modernize sample plugin`). This repository is a mature fork, so upstream is a reference rather than a merge target.

Adopted selectively:

- `src/main.ts` entrypoint and ES2021 build target.
- Strict TypeScript and the modern npm/ESLint/Obsidian lint stack.
- Node `builtinModules`, updated development dependencies, lint CI, and the corrected `versions.json` key check.
- Concise agent guidance adapted to this plugin.

Intentionally not copied:

- Sample source, manifest, settings, README, or package identity.
- The sample's draft-release workflow or automatic staging behavior.
- Its minimum Obsidian version.

## Architecture and compatibility

- The public API, note resolution, migrations and list editing now have separate modules. Keep command registration and lifecycle together. Consider isolating sidebar leaf selection and persistence if a future navigation change needs independent testing.
- The translation form and rules are separate. Settings definitions still live with their controls. Revisit declarative settings during the planned settings redesign and preserve existing saved keys.

## Editor and device checks

- Sidebar Add declines ambiguous nested containers when Obsidian indexes only the enclosing list. A future expansion needs evidence of safe boundaries for both nested code and literal examples.
- Anchored chapter opening intermittently logged `Measure loop restarted more than 5 times` in CodeMirror on Obsidian 1.15.1. Chapter switching worked. Reproduce with consistent viewport, theme and cold versus warm views before changing CSS.
- Three `!important` declarations remain. Removing the heading rule exposed hidden verse headings in the tested themes. The two Note Toolbar padding overrides still need a representative toolbar fixture. Keep `:has()` where it distinguishes verse embeds and poetry. The December 17 comparisons covered John 3, Psalm 23 and the sidebar. Check rendered callouts alongside Note Toolbar in a future theme pass.
- Verify selection handles, touch actions, clipboard permissions and software keyboard visibility on physical mobile hardware. Desktop focus and touch emulation do not cover those checks.

## Release operations

- Both release paths now use the publishing job in `.github/workflows/release.yaml`. The local checks cover workflow syntax, asset contents and exact tag, package, lockfile, manifest and minimum-version agreement. Verify hosted permissions, provenance and published assets during an authorized release.
- Manual bumps still push a version commit and tag atomically to the selected branch. Decide whether to require a reviewed version PR before changing that release policy.

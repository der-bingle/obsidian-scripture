# Graph Report - scripture  (2026-12-23)

## Corpus Check
- 92 files · ~61,926 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 780 nodes · 1721 edges · 40 communities (35 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `991cc886`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Bible Data Loading|Bible Data Loading]]
- [[_COMMUNITY_Chapter Translation Navigator|Chapter Translation Navigator]]
- [[_COMMUNITY_Plugin Lifecycle and Commands|Plugin Lifecycle and Commands]]
- [[_COMMUNITY_Reference Formatting|Reference Formatting]]
- [[_COMMUNITY_Settings Tab and Dialogs|Settings Tab and Dialogs]]
- [[_COMMUNITY_Sidebar View|Sidebar View]]
- [[_COMMUNITY_Callout Formatter|Callout Formatter]]
- [[_COMMUNITY_Scripture List Source Editing|Scripture List Source Editing]]
- [[_COMMUNITY_Package Manifest|Package Manifest]]
- [[_COMMUNITY_Reference-to-Wikilink Conversion|Reference-to-Wikilink Conversion]]
- [[_COMMUNITY_Settings Migration v2|Settings Migration v2]]
- [[_COMMUNITY_Command Reference|Command Reference]]
- [[_COMMUNITY_Sidebar Reference Input|Sidebar Reference Input]]
- [[_COMMUNITY_TypeScript Config|TypeScript Config]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Maintenance Log|Maintenance Log]]
- [[_COMMUNITY_Settings Definitions Tests|Settings Definitions Tests]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Agent Workflow Rules|Agent Workflow Rules]]
- [[_COMMUNITY_Roadmap Decisions|Roadmap Decisions]]
- [[_COMMUNITY_Release and Repository Hygiene|Release and Repository Hygiene]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Bible Data Validation|Bible Data Validation]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Plugin Manifest|Plugin Manifest]]
- [[_COMMUNITY_Note Switcher Modal|Note Switcher Modal]]
- [[_COMMUNITY_Note Resolution and Display|Note Resolution and Display]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Compatibility Contracts|Compatibility Contracts]]
- [[_COMMUNITY_Contributing Guide|Contributing Guide]]
- [[_COMMUNITY_Sidebar Implementation Plan|Sidebar Implementation Plan]]
- [[_COMMUNITY_Release Verification Script|Release Verification Script]]
- [[_COMMUNITY_Scripture References Types|Scripture References Types]]
- [[_COMMUNITY_Claude Instructions|Claude Instructions]]
- [[_COMMUNITY_Copilot Instructions|Copilot Instructions]]

## God Nodes (most connected - your core abstractions)
1. `ScriptureSidebarView` - 54 edges
2. `ScriptureSettings` - 47 edges
3. `Scripture` - 43 edges
4. `BibleTranslation` - 40 edges
5. `CalloutFormatter` - 30 edges
6. `BibleDataLoader` - 28 edges
7. `ScriptureModal` - 24 edges
8. `BibleVerse` - 24 edges
9. `resolveScriptureLink()` - 21 edges
10. `ScriptureListRenderer` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Release workflow (.github/workflows/release.yaml)` --conceptually_related_to--> `Release and repository hygiene`  [INFERRED]
  TECHNICAL-DEBT.md → AGENTS.md
- `build()` --calls--> `buildSettingDefinitions()`  [INFERRED]
  src/__tests__/settings-definitions.test.ts → src/settings-definitions.ts
- `Release and repository hygiene` --references--> `Technical debt register`  [EXTRACTED]
  AGENTS.md → TECHNICAL-DEBT.md
- `Sidebar` --implements--> `Sidebar view and sidebar-* modules`  [INFERRED]
  README.md → AGENTS.md
- `Renamed settings` --conceptually_related_to--> `Whitelist settings migration`  [INFERRED]
  README.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Six settings sections** — readme_settings_translations, readme_settings_sidebar, readme_settings_inserted_passages, readme_settings_links, readme_settings_scripture_lists, readme_settings_appearance [EXTRACTED 0.95]
- **API contract v2 members** — readme_api_version, readme_api_get_preferences, readme_api_format_links, readme_api_get_scripture_callout, readme_api_get_scripture_callouts, readme_api_get_available_translations, readme_api_get_translation_settings [EXTRACTED 0.95]
- **Compatibility contracts protecting integrations** — agents_stable_command_ids, agents_external_settings_keys, agents_syntax_preservation, agents_api_exposure_rule, agents_settings_schema_v2 [INFERRED 0.85]

## Communities (40 total, 5 thin omitted)

### Community 0 - "Bible Data Loading"
Cohesion: 0.07
Nodes (41): BibleDataLoader, CachedTranslation, copyListCallout(), pasteListReferences(), getTestament(), lookupScriptureList(), TranslationLoader, compareReferencesByBookOrder() (+33 more)

### Community 1 - "Chapter Translation Navigator"
Cohesion: 0.09
Nodes (29): formatChapterDisplay(), formatPassageReferenceDisplay(), formatReferenceDisplay(), getBookDisplayName(), ReferenceDisplayOptions, shouldIncludeTranslation(), STANDARD_BOOK_ABBREVIATIONS, toTitleCaseAbbreviation() (+21 more)

### Community 2 - "Plugin Lifecycle and Commands"
Cohesion: 0.09
Nodes (13): InsertionTarget, Scripture, cloneScriptureSidebarState(), createInstanceId(), createScriptureSidebarState(), getScriptureSidebarNavigationTarget(), getSidebarDefaultTranslation(), isRecord() (+5 more)

### Community 3 - "Reference Formatting"
Cohesion: 0.21
Nodes (5): CalloutFormatter, BibleVerse, InsertVerseNumbers, ReferenceFormat, ResolvedScriptureReference

### Community 4 - "Settings Tab and Dialogs"
Cohesion: 0.08
Nodes (16): Settings modules (definitions, tab, dialogs, migrations), ConfirmModal, FileSuggest, FolderSuggest, VaultPathSuggest, SettingModalLike, describeRemoval(), RemoveTranslation (+8 more)

### Community 5 - "Sidebar View"
Cohesion: 0.09
Nodes (5): ScriptureSidebarView, createReadingPreferences(), MODE_LABELS, Preferences, BibleChapter

### Community 6 - "Callout Formatter"
Cohesion: 0.22
Nodes (9): Debt: three remaining !important CSS declarations, MAINTENANCE.md verification record, Debt: manual bumps push commit and tag atomically, Debt: CodeMirror Measure loop restarted warning, Debt: physical mobile hardware verification, Debt: sidebar Add declines ambiguous nested containers, Note Toolbar padding overrides and fixture, Technical debt register (+1 more)

### Community 7 - "Scripture List Source Editing"
Cohesion: 0.12
Nodes (29): createScriptureListRenderContext(), findView(), getListSection(), openListEditor(), replaceListSource(), codeRanges(), findScriptureLists(), findScriptureListSourceRange() (+21 more)

### Community 8 - "Package Manifest"
Cohesion: 0.06
Nodes (31): author, dependencies, scripture-references, description, devDependencies, @codemirror/state, @codemirror/view, esbuild (+23 more)

### Community 9 - "Reference-to-Wikilink Conversion"
Cohesion: 0.20
Nodes (17): addFencedCodeRanges(), addFrontmatterRange(), addReferenceDefinitionRanges(), convertScriptureReferencesToLinks(), findBalancedClosingParenthesis(), findClosingBracket(), findProtectedMarkdownRanges(), formatScriptureReferenceLink() (+9 more)

### Community 10 - "Settings Migration v2"
Cohesion: 0.13
Nodes (19): asBoolean(), isRecord(), migrateStoredSettings(), oneOf(), Raw, readV2(), REFERENCE_FORMATS, REFERENCE_FORMATS_NO_CHAPTER_VERSE (+11 more)

### Community 12 - "Sidebar Reference Input"
Cohesion: 0.20
Nodes (5): NavigateToReference, ScriptureReferenceInputSuggest, getScriptureReferenceSuggestions(), ScriptureReferenceSuggestion, referencesFor()

### Community 13 - "TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, inlineSourceMap, inlineSources, isolatedModules, lib, module (+8 more)

### Community 14 - "Community 14"
Cohesion: 0.22
Nodes (8): Upstream sample-plugin policy, Selectively adopted upstream changes, Architecture and compatibility, Editor and device checks, Intentionally not copied from upstream, Release operations, Technical debt, Upstream baseline

### Community 15 - "Community 15"
Cohesion: 0.31
Nodes (9): BibleDataValidationResult, invalid(), isBibleData(), isNonEmptyString(), isNonNegativeInteger(), isPositiveInteger(), isRecord(), validateBibleData() (+1 more)

### Community 16 - "Maintenance Log"
Cohesion: 0.14
Nodes (13): 09:40 · 4F baseline, 09:44 · Work in progress, 09:45 · Verification and settings, 09:48 · Release and title maintenance, 12:33 Central · One-time continuation, 12:36 · Insert, settings and lifecycle, 12:39 · Lookup and editor state, 12:45 Central · Final verification (+5 more)

### Community 17 - "Settings Definitions Tests"
Cohesion: 0.18
Nodes (9): build(), csb, esv, found(), group(), Loose, nlt, pageOf() (+1 more)

### Community 18 - "Community 18"
Cohesion: 0.20
Nodes (10): Whitelist settings migration, Settings schema v2 (settingsVersion), Appearance, Inserted passages, Links, Renamed settings, Scripture lists, Settings reference (+2 more)

### Community 19 - "Agent Workflow Rules"
Cohesion: 0.18
Nodes (12): Architecture and refactoring workflow, Graphify commit policy (Update generated Graphify map), AGENTS.md agent instructions, Minimum Obsidian version policy, Project overview (TypeScript, esbuild, npm), Testing, Workflow step: codebase-design smallest refactor, Workflow step: query graphify map first (+4 more)

### Community 20 - "Roadmap Decisions"
Cohesion: 0.15
Nodes (12): 3A follow-up · Reuse resolved book metadata, 3A · Shared passage lookup, 3B · List source editing, 3C · Compatibility, Adding to the current note, Maintenance decisions, Navigation and display, Phase handoff (+4 more)

### Community 21 - "Release and Repository Hygiene"
Cohesion: 0.22
Nodes (9): Artifacts not to commit (data.json, corpora, local Graphify state), BRAT deployment update after release, Commands, No Git operations without explicit request, GitHub CLI release dispatch (gh workflow run manual-release.yaml on master), Project, Release and repository hygiene, Watch the release, fast-forward master and verify published assets (+1 more)

### Community 22 - "Community 22"
Cohesion: 0.29
Nodes (7): API exposed only via plugin registry key, Compatibility contracts, Settings keys read by other tools, Never rename released command IDs, Preserve callout Markdown, scriptureList syntax, URI params, ScriptureAPI, Vault-relative path normalization, Commands

### Community 23 - "Bible Data Validation"
Cohesion: 0.05
Nodes (34): BibleChapterNavigator, TranslationSelectorModal, BibleNoteChapterReference, getBibleNoteChapterReference(), getBibleNoteTranslation(), getNoteEnabledTranslations(), isBibleNoteFile(), normalizeNotesDirectory() (+26 more)

### Community 24 - "Community 24"
Cohesion: 0.40
Nodes (5): Coding conventions, No innerHTML with variable data, No Ramda or utility dependency for old convention, Pure transformation, effects at boundaries, Preserve short view-loading delays

### Community 25 - "Community 25"
Cohesion: 0.22
Nodes (9): Architecture, Chapter navigator (frontmatter ID matching), Bible data loading and lookup modules, scripture-list-* modules, Sidebar view and sidebar-* modules, Verse display manager, Features, Sidebar (+1 more)

### Community 26 - "Plugin Manifest"
Cohesion: 0.20
Nodes (9): author, authorUrl, description, fundingUrl, id, isDesktopOnly, minAppVersion, name (+1 more)

### Community 27 - "Note Switcher Modal"
Cohesion: 0.17
Nodes (14): createScriptureAPI(), createScriptureNotes(), InsertFormat, LinkTargetTranslation, ListSourceOrder, OnSubmitCallback, ScriptureCalloutOptions, ScriptureCalloutResult (+6 more)

### Community 28 - "Note Resolution and Display"
Cohesion: 0.07
Nodes (23): TranslationOption, ScriptureLinkResolution, ScriptureNoteSuggestion, ScriptureNoteSwitcherModal, buildSettingDefinitions(), buildTranslationsPage(), countLabel(), destinationLabels (+15 more)

### Community 29 - "Community 29"
Cohesion: 0.23
Nodes (12): Insertion and formatting modules, getDefaultNoteTranslation(), getEffectiveLinkTargetTranslation(), getNoteTranslations(), getRequestedNoteTranslation(), getScriptureNoteTitle(), joinVaultPath(), LinkpathResolver (+4 more)

### Community 30 - "Community 30"
Cohesion: 0.30
Nodes (3): ScriptureListRenderContext, ScriptureListRenderer, ProcessedReference

### Community 31 - "Community 31"
Cohesion: 0.25
Nodes (5): DEFAULT_SETTINGS, verses, context, Loose, settings

### Community 35 - "Compatibility Contracts"
Cohesion: 0.13
Nodes (14): Configuration, Contract version 2, Contributing and releases, Development, From a release, Installation, Links and consolidated notes, Obsidian URI (+6 more)

### Community 39 - "Contributing Guide"
Cohesion: 0.40
Nodes (4): Contributing, Development, Release checks, Reports and proposals

### Community 40 - "Sidebar Implementation Plan"
Cohesion: 0.40
Nodes (4): Compatibility and verification, Decided behavior, Implementation checklist, Scripture Sidebar Implementation Plan

## Knowledge Gaps
- **196 isolated node(s):** `{ version, minAppVersion }`, `lock`, `id`, `name`, `version` (+191 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureSettings` connect `Bible Data Validation` to `Bible Data Loading`, `Chapter Translation Navigator`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Reference-to-Wikilink Conversion`, `Settings Migration v2`, `Settings Definitions Tests`, `Note Switcher Modal`, `Note Resolution and Display`, `Community 29`, `Community 30`, `Community 31`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `ScriptureSidebarView` connect `Sidebar View` to `Bible Data Loading`, `Chapter Translation Navigator`, `Plugin Lifecycle and Commands`, `Scripture List Source Editing`, `Sidebar Reference Input`, `Bible Data Validation`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Why does `Architecture` connect `Community 25` to `Settings Tab and Dialogs`, `Agent Workflow Rules`, `Release and Repository Hygiene`, `Bible Data Validation`, `Note Switcher Modal`, `Community 29`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `{ version, minAppVersion }`, `lock`, `id` to the rest of the system?**
  _200 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Bible Data Loading` be split into smaller, more focused modules?**
  _Cohesion score 0.07288135593220339 - nodes in this community are weakly interconnected._
- **Should `Chapter Translation Navigator` be split into smaller, more focused modules?**
  _Cohesion score 0.08686868686868687 - nodes in this community are weakly interconnected._
- **Should `Plugin Lifecycle and Commands` be split into smaller, more focused modules?**
  _Cohesion score 0.08687943262411348 - nodes in this community are weakly interconnected._
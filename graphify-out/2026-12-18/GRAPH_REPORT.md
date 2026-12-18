# Graph Report - scripture  (2026-12-18)

## Corpus Check
- 92 files · ~61,573 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 770 nodes · 1701 edges · 30 communities (24 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9cb38a34`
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
- [[_COMMUNITY_Maintenance Log|Maintenance Log]]
- [[_COMMUNITY_Settings Definitions Tests|Settings Definitions Tests]]
- [[_COMMUNITY_Agent Workflow Rules|Agent Workflow Rules]]
- [[_COMMUNITY_Roadmap Decisions|Roadmap Decisions]]
- [[_COMMUNITY_Bible Data Validation|Bible Data Validation]]
- [[_COMMUNITY_Plugin Manifest|Plugin Manifest]]
- [[_COMMUNITY_Note Switcher Modal|Note Switcher Modal]]
- [[_COMMUNITY_Note Resolution and Display|Note Resolution and Display]]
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
- `Sidebar` --implements--> `Sidebar view and sidebar-* modules`  [INFERRED]
  README.md → AGENTS.md
- `Renamed settings` --conceptually_related_to--> `Whitelist settings migration`  [INFERRED]
  README.md → AGENTS.md
- `build()` --calls--> `buildSettingDefinitions()`  [INFERRED]
  src/__tests__/settings-definitions.test.ts → src/settings-definitions.ts
- `Debt: isolate sidebar leaf selection and persistence` --conceptually_related_to--> `Sidebar view and sidebar-* modules`  [INFERRED]
  TECHNICAL-DEBT.md → AGENTS.md
- `Release workflow (.github/workflows/release.yaml)` --conceptually_related_to--> `Release and repository hygiene`  [INFERRED]
  TECHNICAL-DEBT.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Six settings sections** — readme_settings_translations, readme_settings_sidebar, readme_settings_inserted_passages, readme_settings_links, readme_settings_scripture_lists, readme_settings_appearance [EXTRACTED 0.95]
- **API contract v2 members** — readme_api_version, readme_api_get_preferences, readme_api_format_links, readme_api_get_scripture_callout, readme_api_get_scripture_callouts, readme_api_get_available_translations, readme_api_get_translation_settings [EXTRACTED 0.95]
- **Compatibility contracts protecting integrations** — agents_stable_command_ids, agents_external_settings_keys, agents_syntax_preservation, agents_api_exposure_rule, agents_settings_schema_v2 [INFERRED 0.85]

## Communities (30 total, 6 thin omitted)

### Community 0 - "Bible Data Loading"
Cohesion: 0.08
Nodes (35): copyListCallout(), pasteListReferences(), ScriptureListRenderContext, getTestament(), lookupScriptureList(), TranslationLoader, compareReferencesByBookOrder(), formatScriptureListReference() (+27 more)

### Community 1 - "Chapter Translation Navigator"
Cohesion: 0.06
Nodes (26): BibleChapterNavigator, BibleNoteChapterReference, getBibleNoteChapterReference(), getBibleNoteTranslation(), isBibleNoteFile(), BibleVerseDisplayManager, displayClasses, getEditorLinkAt() (+18 more)

### Community 2 - "Plugin Lifecycle and Commands"
Cohesion: 0.08
Nodes (19): InsertionTarget, Scripture, SettingController, registerScriptureHover(), cloneScriptureSidebarState(), createInstanceId(), createScriptureSidebarState(), getScriptureSidebarNavigationTarget() (+11 more)

### Community 3 - "Reference Formatting"
Cohesion: 0.09
Nodes (29): formatChapterDisplay(), formatPassageReferenceDisplay(), formatReferenceDisplay(), getBookDisplayName(), ReferenceDisplayOptions, shouldIncludeTranslation(), STANDARD_BOOK_ABBREVIATIONS, toTitleCaseAbbreviation() (+21 more)

### Community 4 - "Settings Tab and Dialogs"
Cohesion: 0.06
Nodes (19): Settings modules (definitions, tab, dialogs, migrations), ConfirmModal, FileSuggest, FolderSuggest, VaultPathSuggest, getSettingModal(), ScriptureSettingTab, SettingModalLike (+11 more)

### Community 5 - "Sidebar View"
Cohesion: 0.10
Nodes (3): ScriptureSidebarView, createReadingPreferences(), BibleChapter

### Community 6 - "Callout Formatter"
Cohesion: 0.23
Nodes (5): CalloutFormatter, BibleVerse, InsertVerseNumbers, ReferenceFormat, verses

### Community 7 - "Scripture List Source Editing"
Cohesion: 0.12
Nodes (29): createScriptureListRenderContext(), findView(), getListSection(), openListEditor(), replaceListSource(), codeRanges(), findScriptureLists(), findScriptureListSourceRange() (+21 more)

### Community 8 - "Package Manifest"
Cohesion: 0.06
Nodes (31): author, dependencies, scripture-references, description, devDependencies, @codemirror/state, @codemirror/view, esbuild (+23 more)

### Community 9 - "Reference-to-Wikilink Conversion"
Cohesion: 0.11
Nodes (29): getDefaultNoteTranslation(), getEffectiveLinkTargetTranslation(), getNoteTranslations(), getRequestedNoteTranslation(), getScriptureNoteTitle(), joinVaultPath(), LinkpathResolver, resolveExistingScriptureTarget() (+21 more)

### Community 10 - "Settings Migration v2"
Cohesion: 0.12
Nodes (21): Whitelist settings migration, Renamed settings, asBoolean(), isRecord(), migrateStoredSettings(), oneOf(), Raw, readV2() (+13 more)

### Community 12 - "Sidebar Reference Input"
Cohesion: 0.20
Nodes (5): NavigateToReference, ScriptureReferenceInputSuggest, getScriptureReferenceSuggestions(), ScriptureReferenceSuggestion, referencesFor()

### Community 13 - "TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, inlineSourceMap, inlineSources, isolatedModules, lib, module (+8 more)

### Community 16 - "Maintenance Log"
Cohesion: 0.14
Nodes (13): 09:40 · 4F baseline, 09:44 · Work in progress, 09:45 · Verification and settings, 09:48 · Release and title maintenance, 12:33 Central · One-time continuation, 12:36 · Insert, settings and lifecycle, 12:39 · Lookup and editor state, 12:45 Central · Final verification (+5 more)

### Community 17 - "Settings Definitions Tests"
Cohesion: 0.18
Nodes (9): build(), csb, esv, found(), group(), Loose, nlt, pageOf() (+1 more)

### Community 19 - "Agent Workflow Rules"
Cohesion: 0.06
Nodes (36): Artifacts not to commit (data.json, corpora, local Graphify state), BRAT deployment update after release, Coding conventions, npm commands (dev, lint, test, build, check), No Git operations without explicit request, Graphify commit policy (Update generated Graphify map), AGENTS.md agent instructions, Minimum Obsidian version policy (+28 more)

### Community 20 - "Roadmap Decisions"
Cohesion: 0.15
Nodes (12): 3A follow-up · Reuse resolved book metadata, 3A · Shared passage lookup, 3B · List source editing, 3C · Compatibility, Adding to the current note, Maintenance decisions, Navigation and display, Phase handoff (+4 more)

### Community 23 - "Bible Data Validation"
Cohesion: 0.05
Nodes (46): Architecture overview, Chapter navigator (frontmatter ID matching), Bible data loading and lookup modules, Insertion and formatting modules, scripture-list-* modules, Verse display manager, TranslationOption, TranslationSelectorModal (+38 more)

### Community 26 - "Plugin Manifest"
Cohesion: 0.20
Nodes (9): author, authorUrl, description, fundingUrl, id, isDesktopOnly, minAppVersion, name (+1 more)

### Community 28 - "Note Resolution and Display"
Cohesion: 0.16
Nodes (17): getNoteEnabledTranslations(), noteTranslation(), buildSettingDefinitions(), buildTranslationsPage(), countLabel(), destinationLabels, dropdown(), pick() (+9 more)

### Community 35 - "Compatibility Contracts"
Cohesion: 0.06
Nodes (33): API exposed only via plugin registry key, Compatibility contracts, Settings keys read by other tools, Settings schema v2 (settingsVersion), Sidebar view and sidebar-* modules, Never rename released command IDs, Preserve callout Markdown, scriptureList syntax, URI params, ScriptureAPI, Vault-relative path normalization (+25 more)

### Community 39 - "Contributing Guide"
Cohesion: 0.40
Nodes (4): Contributing, Development, Release checks, Reports and proposals

### Community 40 - "Sidebar Implementation Plan"
Cohesion: 0.40
Nodes (4): Compatibility and verification, Decided behavior, Implementation checklist, Scripture Sidebar Implementation Plan

## Knowledge Gaps
- **193 isolated node(s):** `From a release`, `Development`, `Scripture sidebar`, `Links and consolidated notes`, `Translations` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureSettings` connect `Chapter Translation Navigator` to `Bible Data Loading`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Callout Formatter`, `Reference-to-Wikilink Conversion`, `Settings Migration v2`, `Command Reference`, `Settings Definitions Tests`, `Bible Data Validation`, `Note Resolution and Display`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `ScriptureSidebarView` connect `Sidebar View` to `Plugin Lifecycle and Commands`, `Reference Formatting`, `Scripture List Source Editing`, `Sidebar Reference Input`, `Bible Data Validation`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Why does `BibleTranslation` connect `Bible Data Validation` to `Bible Data Loading`, `Chapter Translation Navigator`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Sidebar View`, `Reference-to-Wikilink Conversion`, `Settings Migration v2`, `Command Reference`, `Settings Definitions Tests`, `Note Switcher Modal`, `Note Resolution and Display`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `From a release`, `Development`, `Scripture sidebar` to the rest of the system?**
  _198 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Bible Data Loading` be split into smaller, more focused modules?**
  _Cohesion score 0.07539450613676213 - nodes in this community are weakly interconnected._
- **Should `Chapter Translation Navigator` be split into smaller, more focused modules?**
  _Cohesion score 0.06078316773816481 - nodes in this community are weakly interconnected._
- **Should `Plugin Lifecycle and Commands` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._
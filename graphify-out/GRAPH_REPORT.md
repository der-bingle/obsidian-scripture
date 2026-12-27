# Graph Report - scripture  (2026-12-27)

## Corpus Check
- 92 files · ~62,136 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 782 nodes · 1727 edges · 42 communities (34 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `41729eac`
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
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Compatibility Contracts|Compatibility Contracts]]
- [[_COMMUNITY_Contributing Guide|Contributing Guide]]
- [[_COMMUNITY_Sidebar Implementation Plan|Sidebar Implementation Plan]]
- [[_COMMUNITY_Release Verification Script|Release Verification Script]]
- [[_COMMUNITY_Scripture References Types|Scripture References Types]]
- [[_COMMUNITY_Claude Instructions|Claude Instructions]]
- [[_COMMUNITY_Copilot Instructions|Copilot Instructions]]

## God Nodes (most connected - your core abstractions)
1. `ScriptureSidebarView` - 55 edges
2. `ScriptureSettings` - 47 edges
3. `Scripture` - 43 edges
4. `BibleTranslation` - 40 edges
5. `CalloutFormatter` - 30 edges
6. `BibleDataLoader` - 28 edges
7. `BibleVerse` - 24 edges
8. `ScriptureModal` - 24 edges
9. `resolveScriptureLink()` - 21 edges
10. `ScriptureListRenderer` - 19 edges

## Surprising Connections (you probably didn't know these)
- `renderScripturePassage()` --implements--> `Chapter-level heading (superscription)`  [INFERRED]
  src/scripture-passage-renderer.ts → README.md
- `validateBibleData()` --implements--> `Chapter-level heading (superscription)`  [INFERRED]
  src/bible-data-validation.ts → README.md
- `Release workflow (.github/workflows/release.yaml)` --conceptually_related_to--> `Release and repository hygiene`  [INFERRED]
  TECHNICAL-DEBT.md → AGENTS.md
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

## Communities (42 total, 8 thin omitted)

### Community 0 - "Bible Data Loading"
Cohesion: 0.06
Nodes (49): BibleDataLoader, CachedTranslation, copyListCallout(), pasteListReferences(), createScriptureListRenderContext(), findView(), getListSection(), openListEditor() (+41 more)

### Community 1 - "Chapter Translation Navigator"
Cohesion: 0.09
Nodes (27): Insertion and formatting modules, formatChapterDisplay(), formatPassageReferenceDisplay(), formatReferenceDisplay(), getBookDisplayName(), ReferenceDisplayOptions, shouldIncludeTranslation(), STANDARD_BOOK_ABBREVIATIONS (+19 more)

### Community 2 - "Plugin Lifecycle and Commands"
Cohesion: 0.09
Nodes (13): InsertionTarget, Scripture, cloneScriptureSidebarState(), createInstanceId(), createScriptureSidebarState(), getSidebarDefaultTranslation(), isRecord(), parseScriptureSidebarState() (+5 more)

### Community 3 - "Reference Formatting"
Cohesion: 0.23
Nodes (4): CalloutFormatter, BibleVerse, InsertVerseNumbers, ReferenceFormat

### Community 4 - "Settings Tab and Dialogs"
Cohesion: 0.06
Nodes (18): Settings modules (definitions, tab, dialogs, migrations), ConfirmModal, FileSuggest, FolderSuggest, VaultPathSuggest, getSettingModal(), ScriptureSettingTab, SettingModalLike (+10 more)

### Community 5 - "Sidebar View"
Cohesion: 0.09
Nodes (7): getScriptureSidebarNavigationTarget(), ChapterLink, ScriptureSidebarView, createReadingPreferences(), createSidebarToolbar(), BibleBook, BibleChapter

### Community 6 - "Callout Formatter"
Cohesion: 0.22
Nodes (9): Debt: three remaining !important CSS declarations, MAINTENANCE.md verification record, Debt: manual bumps push commit and tag atomically, Debt: CodeMirror Measure loop restarted warning, Debt: physical mobile hardware verification, Debt: sidebar Add declines ambiguous nested containers, Note Toolbar padding overrides and fixture, Technical debt register (+1 more)

### Community 7 - "Scripture List Source Editing"
Cohesion: 0.14
Nodes (24): codeRanges(), findScriptureLists(), findScriptureListSourceRange(), firstListRange(), hasLiteralConflict(), indentSource(), isCurrentList(), isIndexedList() (+16 more)

### Community 8 - "Package Manifest"
Cohesion: 0.06
Nodes (31): author, dependencies, scripture-references, description, devDependencies, @codemirror/state, @codemirror/view, esbuild (+23 more)

### Community 9 - "Reference-to-Wikilink Conversion"
Cohesion: 0.22
Nodes (16): addFencedCodeRanges(), addFrontmatterRange(), addReferenceDefinitionRanges(), convertScriptureReferencesToLinks(), findBalancedClosingParenthesis(), findClosingBracket(), findProtectedMarkdownRanges(), getInlineCodeEnd() (+8 more)

### Community 10 - "Settings Migration v2"
Cohesion: 0.06
Nodes (42): createScriptureAPI(), createScriptureNotes(), asBoolean(), isRecord(), migrateStoredSettings(), oneOf(), Raw, readV2() (+34 more)

### Community 12 - "Sidebar Reference Input"
Cohesion: 0.20
Nodes (5): NavigateToReference, ScriptureReferenceInputSuggest, getScriptureReferenceSuggestions(), ScriptureReferenceSuggestion, referencesFor()

### Community 13 - "TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, inlineSourceMap, inlineSources, isolatedModules, lib, module (+8 more)

### Community 14 - "Community 14"
Cohesion: 0.18
Nodes (10): Minimum Obsidian version policy, Project overview (TypeScript, esbuild, npm), Upstream sample-plugin policy, Selectively adopted upstream changes, Architecture and compatibility, Editor and device checks, Intentionally not copied from upstream, Release operations (+2 more)

### Community 15 - "Community 15"
Cohesion: 0.33
Nodes (5): Commands, AGENTS.md agent instructions, Project, Testing, Workflow step: tdd characterization tests

### Community 16 - "Maintenance Log"
Cohesion: 0.14
Nodes (13): 09:40 · 4F baseline, 09:44 · Work in progress, 09:45 · Verification and settings, 09:48 · Release and title maintenance, 12:33 Central · One-time continuation, 12:36 · Insert, settings and lifecycle, 12:39 · Lookup and editor state, 12:45 Central · Final verification (+5 more)

### Community 17 - "Settings Definitions Tests"
Cohesion: 0.20
Nodes (8): csb, esv, found(), group(), Loose, nlt, pageOf(), row()

### Community 18 - "Community 18"
Cohesion: 0.27
Nodes (10): getBibleNoteChapterReference(), getBibleNoteTranslation(), getNoteEnabledTranslations(), isBibleNoteFile(), normalizeNotesDirectory(), displayClasses, SettingController, noteTranslation() (+2 more)

### Community 19 - "Agent Workflow Rules"
Cohesion: 0.29
Nodes (7): Architecture and refactoring workflow, Graphify commit policy (Update generated Graphify map), Workflow step: codebase-design smallest refactor, Workflow step: query graphify map first, Workflow step: refresh Graphify after commit, Workflow step: review-and-simplify-changes, Workflow step: verify map against source and tests

### Community 20 - "Roadmap Decisions"
Cohesion: 0.15
Nodes (12): 3A follow-up · Reuse resolved book metadata, 3A · Shared passage lookup, 3B · List source editing, 3C · Compatibility, Adding to the current note, Maintenance decisions, Navigation and display, Phase handoff (+4 more)

### Community 21 - "Release and Repository Hygiene"
Cohesion: 0.33
Nodes (7): Artifacts not to commit (data.json, corpora, local Graphify state), BRAT deployment update after release, No Git operations without explicit request, GitHub CLI release dispatch (gh workflow run manual-release.yaml on master), Release and repository hygiene, Watch the release, fast-forward master and verify published assets, Version metadata consistency

### Community 22 - "Community 22"
Cohesion: 0.40
Nodes (5): API exposed only via plugin registry key, Compatibility contracts, Settings keys read by other tools, Preserve callout Markdown, scriptureList syntax, URI params, ScriptureAPI, Vault-relative path normalization

### Community 23 - "Bible Data Validation"
Cohesion: 0.19
Nodes (4): BibleChapterNavigator, TranslationOption, BibleTranslation, ScriptureSettings

### Community 24 - "Community 24"
Cohesion: 0.40
Nodes (5): Coding conventions, No innerHTML with variable data, No Ramda or utility dependency for old convention, Pure transformation, effects at boundaries, Preserve short view-loading delays

### Community 25 - "Community 25"
Cohesion: 0.18
Nodes (10): BibleNoteChapterReference, getEditorLinkAt(), getHoverLink(), getScriptureHoverRange(), registerScriptureHover(), app, file, findFromDOM (+2 more)

### Community 26 - "Plugin Manifest"
Cohesion: 0.20
Nodes (9): author, authorUrl, description, fundingUrl, id, isDesktopOnly, minAppVersion, name (+1 more)

### Community 27 - "Note Switcher Modal"
Cohesion: 0.33
Nodes (6): registerScriptureLinkInterceptor(), getScriptureLinkVerse(), isPlainScriptureClick(), Handlers, RenderContext, setup()

### Community 28 - "Note Resolution and Display"
Cohesion: 0.10
Nodes (29): getDefaultNoteTranslation(), getEffectiveLinkTargetTranslation(), getNoteTranslations(), getRequestedNoteTranslation(), getScriptureNoteTitle(), joinVaultPath(), LinkpathResolver, resolveExistingScriptureTarget() (+21 more)

### Community 29 - "Community 29"
Cohesion: 0.40
Nodes (5): Architecture, Chapter navigator (frontmatter ID matching), Bible data loading and lookup modules, scripture-list-* modules, Verse display manager

### Community 33 - "Community 33"
Cohesion: 0.60
Nodes (3): isTrue(), parseScriptureSidebarUriRequest(), ScriptureSidebarUriRequest

### Community 35 - "Compatibility Contracts"
Cohesion: 0.06
Nodes (40): Whitelist settings migration, Settings schema v2 (settingsVersion), Sidebar view and sidebar-* modules, Never rename released command IDs, Appearance, Chapter-level heading (superscription), Commands, Configuration (+32 more)

### Community 39 - "Contributing Guide"
Cohesion: 0.40
Nodes (4): Contributing, Development, Release checks, Reports and proposals

### Community 40 - "Sidebar Implementation Plan"
Cohesion: 0.40
Nodes (4): Compatibility and verification, Decided behavior, Implementation checklist, Scripture Sidebar Implementation Plan

## Knowledge Gaps
- **196 isolated node(s):** `From a release`, `Development`, `Scripture sidebar`, `Links and consolidated notes`, `Translations` (+191 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureSettings` connect `Bible Data Validation` to `Bible Data Loading`, `Chapter Translation Navigator`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Reference-to-Wikilink Conversion`, `Settings Migration v2`, `Settings Definitions Tests`, `Community 18`, `Community 25`, `Note Switcher Modal`, `Note Resolution and Display`, `Community 30`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `ScriptureSidebarView` connect `Sidebar View` to `Bible Data Loading`, `Chapter Translation Navigator`, `Plugin Lifecycle and Commands`, `Scripture List Source Editing`, `Sidebar Reference Input`, `Community 18`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Why does `Architecture` connect `Community 29` to `Chapter Translation Navigator`, `Compatibility Contracts`, `Settings Tab and Dialogs`, `Settings Migration v2`, `Community 15`, `Community 18`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `From a release`, `Development`, `Scripture sidebar` to the rest of the system?**
  _200 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Bible Data Loading` be split into smaller, more focused modules?**
  _Cohesion score 0.05671466353217749 - nodes in this community are weakly interconnected._
- **Should `Chapter Translation Navigator` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Plugin Lifecycle and Commands` be split into smaller, more focused modules?**
  _Cohesion score 0.0851063829787234 - nodes in this community are weakly interconnected._
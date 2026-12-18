# Graph Report - .  (2026-12-17)

## Corpus Check
- 96 files · ~61,045 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 851 nodes · 1814 edges · 47 communities (42 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.86)
- Token cost: 261,578 input · 0 output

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
- [[_COMMUNITY_API Contract v2|API Contract v2]]
- [[_COMMUNITY_Shared Types and API Glue|Shared Types and API Glue]]
- [[_COMMUNITY_Maintenance Log|Maintenance Log]]
- [[_COMMUNITY_Settings Definitions Tests|Settings Definitions Tests]]
- [[_COMMUNITY_Translation Configuration|Translation Configuration]]
- [[_COMMUNITY_Agent Workflow Rules|Agent Workflow Rules]]
- [[_COMMUNITY_Roadmap Decisions|Roadmap Decisions]]
- [[_COMMUNITY_Links and Hover Previews|Links and Hover Previews]]
- [[_COMMUNITY_Scripture List Features|Scripture List Features]]
- [[_COMMUNITY_Bible Data Validation|Bible Data Validation]]
- [[_COMMUNITY_Settings Reference and Schema|Settings Reference and Schema]]
- [[_COMMUNITY_Sidebar Debt and Verification|Sidebar Debt and Verification]]
- [[_COMMUNITY_Plugin Manifest|Plugin Manifest]]
- [[_COMMUNITY_Note Switcher Modal|Note Switcher Modal]]
- [[_COMMUNITY_Note Resolution and Display|Note Resolution and Display]]
- [[_COMMUNITY_Release Hygiene|Release Hygiene]]
- [[_COMMUNITY_Sidebar Settings and URIs|Sidebar Settings and URIs]]
- [[_COMMUNITY_Legacy API Members|Legacy API Members]]
- [[_COMMUNITY_Sidebar Navigation Features|Sidebar Navigation Features]]
- [[_COMMUNITY_Formatter and README Tests|Formatter and README Tests]]
- [[_COMMUNITY_Sidebar Reading Preferences|Sidebar Reading Preferences]]
- [[_COMMUNITY_Compatibility Contracts|Compatibility Contracts]]
- [[_COMMUNITY_API Tests|API Tests]]
- [[_COMMUNITY_Coding Conventions|Coding Conventions]]
- [[_COMMUNITY_Upstream Sample Policy|Upstream Sample Policy]]
- [[_COMMUNITY_Contributing Guide|Contributing Guide]]
- [[_COMMUNITY_Sidebar Implementation Plan|Sidebar Implementation Plan]]
- [[_COMMUNITY_Privacy and License|Privacy and License]]
- [[_COMMUNITY_Release Verification Script|Release Verification Script]]
- [[_COMMUNITY_Scripture References Types|Scripture References Types]]
- [[_COMMUNITY_Claude Instructions|Claude Instructions]]
- [[_COMMUNITY_Copilot Instructions|Copilot Instructions]]

## God Nodes (most connected - your core abstractions)
1. `ScriptureSidebarView` - 53 edges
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
- `Development workflow and npm checks` --semantically_similar_to--> `npm commands (dev, lint, test, build, check)`  [INFERRED] [semantically similar]
  README.md → AGENTS.md
- `API exposed only via plugin registry key` --semantically_similar_to--> `API registry key obsidian-scripture (retired scripture key)`  [INFERRED] [semantically similar]
  AGENTS.md → README.md
- `Scripture sidebar` --implements--> `Sidebar view and sidebar-* modules`  [INFERRED]
  README.md → AGENTS.md
- `Commands and stable IDs` --conceptually_related_to--> `Never rename released command IDs`  [EXTRACTED]
  README.md → AGENTS.md
- `scriptureList code block syntax` --implements--> `scripture-list-* modules`  [INFERRED]
  README.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Six settings sections** — readme_settings_translations, readme_settings_sidebar, readme_settings_inserted_passages, readme_settings_links, readme_settings_scripture_lists, readme_settings_appearance [EXTRACTED 0.95]
- **API contract v2 members** — readme_api_version, readme_api_get_preferences, readme_api_format_links, readme_api_get_scripture_callout, readme_api_get_scripture_callouts, readme_api_get_available_translations, readme_api_get_translation_settings [EXTRACTED 0.95]
- **Compatibility contracts protecting integrations** — agents_stable_command_ids, agents_external_settings_keys, agents_syntax_preservation, agents_api_exposure_rule, agents_settings_schema_v2 [INFERRED 0.85]

## Communities (47 total, 5 thin omitted)

### Community 0 - "Bible Data Loading"
Cohesion: 0.06
Nodes (43): BibleDataLoader, CachedTranslation, copyListCallout(), pasteListReferences(), ScriptureListRenderContext, getTestament(), lookupScriptureList(), TranslationLoader (+35 more)

### Community 1 - "Chapter Translation Navigator"
Cohesion: 0.05
Nodes (31): BibleChapterNavigator, TranslationOption, TranslationSelectorModal, BibleNoteChapterReference, getBibleNoteChapterReference(), getBibleNoteTranslation(), isBibleNoteFile(), normalizeNotesDirectory() (+23 more)

### Community 2 - "Plugin Lifecycle and Commands"
Cohesion: 0.07
Nodes (24): InsertionTarget, Scripture, SettingController, ScriptureListRendererCallbacks, cloneScriptureSidebarState(), createInstanceId(), createScriptureSidebarState(), getScriptureSidebarNavigationTarget() (+16 more)

### Community 3 - "Reference Formatting"
Cohesion: 0.06
Nodes (44): Insertion and formatting modules, buildEnglishAbbrevMap(), formatChapterDisplay(), formatReferenceDisplay(), getBookDisplayName(), getEnglishAbbreviation(), ReferenceDisplayOptions, shouldIncludeTranslation() (+36 more)

### Community 4 - "Settings Tab and Dialogs"
Cohesion: 0.06
Nodes (18): Settings modules (definitions, tab, dialogs, migrations), ConfirmModal, FileSuggest, FolderSuggest, VaultPathSuggest, getSettingModal(), ScriptureSettingTab, SettingModalLike (+10 more)

### Community 5 - "Sidebar View"
Cohesion: 0.10
Nodes (6): ChapterLink, ScriptureSidebarView, createReadingPreferences(), createSidebarToolbar(), BibleBook, BibleChapter

### Community 6 - "Callout Formatter"
Cohesion: 0.12
Nodes (7): CalloutFormatter, ScriptureModal, BibleVerse, InsertFormat, InsertVerseNumbers, OnSubmitCallback, ReferenceFormat

### Community 7 - "Scripture List Source Editing"
Cohesion: 0.12
Nodes (29): createScriptureListRenderContext(), findView(), getListSection(), openListEditor(), replaceListSource(), codeRanges(), findScriptureLists(), findScriptureListSourceRange() (+21 more)

### Community 8 - "Package Manifest"
Cohesion: 0.06
Nodes (31): author, dependencies, scripture-references, description, devDependencies, @codemirror/state, @codemirror/view, esbuild (+23 more)

### Community 9 - "Reference-to-Wikilink Conversion"
Cohesion: 0.19
Nodes (18): formatPassageReferenceDisplay(), addFencedCodeRanges(), addFrontmatterRange(), addReferenceDefinitionRanges(), convertScriptureReferencesToLinks(), findBalancedClosingParenthesis(), findClosingBracket(), findProtectedMarkdownRanges() (+10 more)

### Community 10 - "Settings Migration v2"
Cohesion: 0.15
Nodes (17): asBoolean(), isRecord(), migrateStoredSettings(), oneOf(), Raw, readV2(), REFERENCE_FORMATS, REFERENCE_FORMATS_NO_CHAPTER_VERSE (+9 more)

### Community 11 - "Command Reference"
Cohesion: 0.15
Nodes (17): Command: Insert (insert-scripture), Command: Insert link (insert-scripture-link), Command: Open chapter in other translation, Command: Open from clipboard, Command: Open new sidebar, Command: Open note (open-scripture-note), Command: Open sidebar, Commands: Toggle verse numbers, Show first verse only, Show all verse numbers (+9 more)

### Community 12 - "Sidebar Reference Input"
Cohesion: 0.20
Nodes (5): NavigateToReference, ScriptureReferenceInputSuggest, getScriptureReferenceSuggestions(), ScriptureReferenceSuggestion, referencesFor()

### Community 13 - "TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, inlineSourceMap, inlineSources, isolatedModules, lib, module (+8 more)

### Community 14 - "API Contract v2"
Cohesion: 0.14
Nodes (15): API contract version 2, Frozen copies from API getters, API member: getPreferences, API member: getScriptureCallout, API member: getScriptureCallouts, Preferences object shape (links, inserts, lists), API member: version, Setting: Callout folding (+7 more)

### Community 15 - "Shared Types and API Glue"
Cohesion: 0.19
Nodes (10): BibleVerseData, CalloutFolding, LinkTargetTranslation, ListSourceOrder, ScriptureCalloutOptions, ScriptureCalloutResult, ScriptureLinkOptions, ScriptureLinkResult (+2 more)

### Community 16 - "Maintenance Log"
Cohesion: 0.14
Nodes (13): 09:40 · 4F baseline, 09:44 · Work in progress, 09:45 · Verification and settings, 09:48 · Release and title maintenance, 12:33 Central · One-time continuation, 12:36 · Insert, settings and lifecycle, 12:39 · Lookup and editor state, 12:45 Central · Final verification (+5 more)

### Community 17 - "Settings Definitions Tests"
Cohesion: 0.20
Nodes (8): csb, esv, found(), group(), Loose, nlt, pageOf(), row()

### Community 18 - "Translation Configuration"
Cohesion: 0.17
Nodes (13): Chapter navigator (frontmatter ID matching), Translation Abbreviation setting, Bible data file setting, Translation JSON data shape, Chapter notes (toggle and folder), Configuration of translations, Frontmatter chapter id (JHN.003), Translation Full name setting (+5 more)

### Community 19 - "Agent Workflow Rules"
Cohesion: 0.17
Nodes (13): npm commands (dev, lint, test, build, check), No Git operations without explicit request, Graphify commit policy (Update generated Graphify map), AGENTS.md agent instructions, Architecture and refactoring workflow, Testing guidance and smoke paths, Workflow step: codebase-design smallest refactor, Workflow step: query graphify map first (+5 more)

### Community 20 - "Roadmap Decisions"
Cohesion: 0.15
Nodes (12): 3A follow-up · Reuse resolved book metadata, 3A · Shared passage lookup, 3B · List source editing, 3C · Compatibility, Adding to the current note, Maintenance decisions, Navigation and display, Phase handoff (+4 more)

### Community 21 - "Links and Hover Previews"
Cohesion: 0.21
Nodes (12): API member: formatLinks, Command: Convert references to wikilinks, Single canonical note set procedure, Convert references to wikilinks, Hover previews, Links and consolidated notes, Setting: Hover previews, Setting: Link destination (+4 more)

### Community 22 - "Scripture List Features"
Cohesion: 0.24
Nodes (11): scripture-list-* modules, List reference sidebar navigation behavior, Rendered list actions (edit, append, paste, copy callout, fold), scriptureList row highlighting (- and * prefix), scriptureList code block syntax, Setting: Reference column, Setting: Reference destination, Setting: Source book names (+3 more)

### Community 23 - "Bible Data Validation"
Cohesion: 0.31
Nodes (9): BibleDataValidationResult, invalid(), isBibleData(), isNonEmptyString(), isNonNegativeInteger(), isPositiveInteger(), isRecord(), validateBibleData() (+1 more)

### Community 24 - "Settings Reference and Schema"
Cohesion: 0.20
Nodes (10): Minimum Obsidian version policy, Whitelist settings migration, Settings schema v2 (settingsVersion), Minimum Obsidian version 1.15.1, Renamed settings and automatic migration, Setting: Fonts, colors and spacing, Settings section: Appearance, Settings reference (+2 more)

### Community 25 - "Sidebar Debt and Verification"
Cohesion: 0.22
Nodes (10): Sidebar view and sidebar-* modules, Sidebar Add action, Architecture and compatibility debt, Debt: three remaining !important CSS declarations, MAINTENANCE.md verification record, Debt: physical mobile hardware verification, Debt: sidebar Add declines ambiguous nested containers, Note Toolbar padding overrides and fixture (+2 more)

### Community 26 - "Plugin Manifest"
Cohesion: 0.20
Nodes (9): author, authorUrl, description, fundingUrl, id, isDesktopOnly, minAppVersion, name (+1 more)

### Community 28 - "Note Resolution and Display"
Cohesion: 0.25
Nodes (7): Architecture overview, Bible data loading and lookup modules, Verse display manager, getNoteEnabledTranslations(), noteTranslation(), openResolvedScriptureNote(), ScriptureAPI

### Community 29 - "Release Hygiene"
Cohesion: 0.22
Nodes (9): Artifacts not to commit (data.json, corpora, local Graphify state), BRAT deployment update after release, Release and repository hygiene, Version metadata consistency, Contributing and releases, Installation from a release, Release assets (main.js, manifest.json, styles.css), Debt: manual bumps push commit and tag atomically (+1 more)

### Community 30 - "Sidebar Settings and URIs"
Cohesion: 0.22
Nodes (9): Preserve callout Markdown, scriptureList syntax, URI params, ScriptureAPI, Setting: New sidebar translation, Setting: Reading verse numbers, Settings section: Sidebar, Sidebar Aa text size and verse-number override, Obsidian URI handlers, URI: obsidian://scripture/open-scripture-note, URI: obsidian://scripture/open-scripture-sidebar (+1 more)

### Community 31 - "Legacy API Members"
Cohesion: 0.22
Nodes (9): API member: formatVerseReference, API member: getAvailableTranslations, API member: getPrimaryTranslation, API member: getTranslationSettings, API member: normalizeBookName, API member: openScriptureNote, API member: parseScriptureReference, API member: resolveScriptureNote (+1 more)

### Community 32 - "Sidebar Navigation Features"
Cohesion: 0.25
Nodes (8): Command: Open current chapter in sidebar, Command: Open sidebar from clipboard, Open current chapter in sidebar, Scripture sidebar, Device-local sidebar reading position, Sidebar Back and Forward history, Sidebar More menu, Sidebar reference input and suggestions

### Community 33 - "Formatter and README Tests"
Cohesion: 0.25
Nodes (5): DEFAULT_SETTINGS, verses, context, Loose, settings

### Community 34 - "Sidebar Reading Preferences"
Cohesion: 0.29
Nodes (3): MODE_LABELS, Preferences, VerseNumberDisplay

### Community 35 - "Compatibility Contracts"
Cohesion: 0.33
Nodes (6): API exposed only via plugin registry key, Compatibility contracts, Settings keys read by other tools, Never rename released command IDs, Vault-relative path normalization, API registry key obsidian-scripture (retired scripture key)

### Community 36 - "API Tests"
Cohesion: 0.40
Nodes (5): createScriptureAPI(), createScriptureNotes(), csb, net, setup()

### Community 37 - "Coding Conventions"
Cohesion: 0.40
Nodes (5): Coding conventions, No innerHTML with variable data, No Ramda or utility dependency for old convention, Pure transformation, effects at boundaries, Preserve short view-loading delays

### Community 38 - "Upstream Sample Policy"
Cohesion: 0.40
Nodes (5): Project overview (TypeScript, esbuild, npm), Upstream sample-plugin policy, Selectively adopted upstream changes, Intentionally not copied from upstream, Upstream baseline (commit f8667ce)

### Community 39 - "Contributing Guide"
Cohesion: 0.40
Nodes (4): Contributing, Development, Release checks, Reports and proposals

### Community 40 - "Sidebar Implementation Plan"
Cohesion: 0.40
Nodes (4): Compatibility and verification, Decided behavior, Implementation checklist, Scripture Sidebar Implementation Plan

### Community 41 - "Privacy and License"
Cohesion: 0.50
Nodes (4): Local-only operation and privacy, MIT License, Privacy and permissions, Scripture for Obsidian plugin

## Knowledge Gaps
- **200 isolated node(s):** `{ version, minAppVersion }`, `lock`, `id`, `name`, `version` (+195 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureSettings` connect `Chapter Translation Navigator` to `Bible Data Loading`, `Formatter and README Tests`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Callout Formatter`, `Reference-to-Wikilink Conversion`, `Settings Migration v2`, `Shared Types and API Glue`, `Settings Definitions Tests`, `Note Resolution and Display`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Why does `ScriptureSidebarView` connect `Sidebar View` to `Bible Data Loading`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Sidebar Reference Input`, `Shared Types and API Glue`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `BibleTranslation` connect `Chapter Translation Navigator` to `Bible Data Loading`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Sidebar View`, `Callout Formatter`, `API Tests`, `Settings Migration v2`, `Shared Types and API Glue`, `Settings Definitions Tests`, `Note Switcher Modal`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `{ version, minAppVersion }`, `lock`, `id` to the rest of the system?**
  _205 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Bible Data Loading` be split into smaller, more focused modules?**
  _Cohesion score 0.05860805860805861 - nodes in this community are weakly interconnected._
- **Should `Chapter Translation Navigator` be split into smaller, more focused modules?**
  _Cohesion score 0.05251141552511415 - nodes in this community are weakly interconnected._
- **Should `Plugin Lifecycle and Commands` be split into smaller, more focused modules?**
  _Cohesion score 0.06558118498417007 - nodes in this community are weakly interconnected._
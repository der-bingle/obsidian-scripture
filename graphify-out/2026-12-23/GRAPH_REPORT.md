# Graph Report - scripture  (2026-12-18)

## Corpus Check
- 98 files · ~61,651 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 780 nodes · 1721 edges · 38 communities (30 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `13535ae1`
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
- `Sidebar` --implements--> `Sidebar view and sidebar-* modules`  [INFERRED]
  README.md → AGENTS.md
- `build()` --calls--> `buildSettingDefinitions()`  [INFERRED]
  src/__tests__/settings-definitions.test.ts → src/settings-definitions.ts
- `Release and repository hygiene` --references--> `Technical debt register`  [EXTRACTED]
  AGENTS.md → TECHNICAL-DEBT.md
- `Renamed settings` --conceptually_related_to--> `Whitelist settings migration`  [INFERRED]
  README.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Six settings sections** — readme_settings_translations, readme_settings_sidebar, readme_settings_inserted_passages, readme_settings_links, readme_settings_scripture_lists, readme_settings_appearance [EXTRACTED 0.95]
- **API contract v2 members** — readme_api_version, readme_api_get_preferences, readme_api_format_links, readme_api_get_scripture_callout, readme_api_get_scripture_callouts, readme_api_get_available_translations, readme_api_get_translation_settings [EXTRACTED 0.95]
- **Compatibility contracts protecting integrations** — agents_stable_command_ids, agents_external_settings_keys, agents_syntax_preservation, agents_api_exposure_rule, agents_settings_schema_v2 [INFERRED 0.85]

## Communities (38 total, 8 thin omitted)

### Community 0 - "Bible Data Loading"
Cohesion: 0.08
Nodes (35): books, loader, settings, normalize(), translation, second, fourth, bibleData (+27 more)

### Community 1 - "Chapter Translation Navigator"
Cohesion: 0.17
Nodes (12): findFromDOM, file, links, app, Handlers, RenderContext, setup(), getEditorLinkAt() (+4 more)

### Community 2 - "Plugin Lifecycle and Commands"
Cohesion: 0.06
Nodes (26): settings, john, InsertionTarget, Scripture, registerScriptureHover(), ScriptureSidebarNavigationTarget, isRecord(), createInstanceId() (+18 more)

### Community 3 - "Reference Formatting"
Cohesion: 0.08
Nodes (30): verses, settings, context, Loose, csb, net, setup(), settings (+22 more)

### Community 4 - "Settings Tab and Dialogs"
Cohesion: 0.06
Nodes (18): csb, net, ConfirmModal, VaultPathSuggest, FileSuggest, FolderSuggest, SettingModalLike, getSettingModal() (+10 more)

### Community 5 - "Sidebar View"
Cohesion: 0.08
Nodes (9): renderScripturePassage(), renderVerseContent(), ChapterLink, ScriptureSidebarView, selectedVerses(), createSidebarToolbar(), BibleBook, BibleChapter (+1 more)

### Community 6 - "Callout Formatter"
Cohesion: 0.17
Nodes (12): Sidebar view and sidebar-* modules, Technical debt register, Architecture and compatibility debt, Debt: isolate sidebar leaf selection and persistence, Debt: sidebar Add declines ambiguous nested containers, Debt: CodeMirror Measure loop restarted warning, Debt: three remaining !important CSS declarations, Note Toolbar padding overrides and fixture (+4 more)

### Community 7 - "Scripture List Source Editing"
Cohesion: 0.12
Nodes (28): setup(), getListSection(), findView(), openListEditor(), replaceListSource(), ScriptureListSectionHint, ScriptureListSourceRange, ScriptureListBlock (+20 more)

### Community 8 - "Package Manifest"
Cohesion: 0.06
Nodes (31): name, version, description, main, type, scripts, dev, build (+23 more)

### Community 9 - "Reference-to-Wikilink Conversion"
Cohesion: 0.20
Nodes (17): settings, ScriptureReferenceLinkTransform, TextRange, convertScriptureReferencesToLinks(), transformSegment(), formatScriptureReferenceLink(), findProtectedMarkdownRanges(), addFrontmatterRange() (+9 more)

### Community 10 - "Settings Migration v2"
Cohesion: 0.12
Nodes (22): withTranslation, migrate(), SettingsMigrationResult, Raw, isRecord(), REFERENCE_FORMATS, REFERENCE_FORMATS_NO_CHAPTER_VERSE, oneOf() (+14 more)

### Community 12 - "Sidebar Reference Input"
Cohesion: 0.20
Nodes (5): referencesFor(), NavigateToReference, ScriptureReferenceInputSuggest, ScriptureReferenceSuggestion, getScriptureReferenceSuggestions()

### Community 13 - "TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, inlineSourceMap, inlineSources, module, target, strict, noImplicitReturns, noFallthroughCasesInSwitch (+8 more)

### Community 14 - "Community 14"
Cohesion: 0.18
Nodes (10): Technical debt, Upstream baseline, Architecture and compatibility, Editor and device checks, Release operations, Project overview (TypeScript, esbuild, npm), Minimum Obsidian version policy, Upstream sample-plugin policy (+2 more)

### Community 15 - "Community 15"
Cohesion: 0.31
Nodes (9): validBible, BibleDataValidationResult, isRecord(), isNonEmptyString(), isNonNegativeInteger(), isPositiveInteger(), invalid(), validateBibleData() (+1 more)

### Community 16 - "Maintenance Log"
Cohesion: 0.14
Nodes (13): Scripture maintenance · December 17, Handoff, 09:40 · 4F baseline, 09:44 · Work in progress, 09:45 · Verification and settings, 09:48 · Release and title maintenance, 12:33 Central · One-time continuation, 12:36 · Insert, settings and lifecycle (+5 more)

### Community 17 - "Settings Definitions Tests"
Cohesion: 0.18
Nodes (9): csb, nlt, esv, Loose, build(), found(), group(), row() (+1 more)

### Community 19 - "Agent Workflow Rules"
Cohesion: 0.19
Nodes (11): Project, Commands, Architecture and refactoring workflow, Testing, AGENTS.md agent instructions, No Git operations without explicit request, Workflow step: query graphify map first, Workflow step: verify map against source and tests (+3 more)

### Community 20 - "Roadmap Decisions"
Cohesion: 0.15
Nodes (12): Scripture roadmap, Phases, Maintenance decisions, 3A · Shared passage lookup, 3A follow-up · Reuse resolved book metadata, 3B · List source editing, 3C · Compatibility, Sidebar decisions (+4 more)

### Community 21 - "Release and Repository Hygiene"
Cohesion: 0.29
Nodes (8): Release and repository hygiene, Workflow step: refresh Graphify after commit, Version metadata consistency, Graphify commit policy (Update generated Graphify map), BRAT deployment update after release, Artifacts not to commit (data.json, corpora, local Graphify state), GitHub CLI release dispatch (gh workflow run manual-release.yaml on master), Watch the release, fast-forward master and verify published assets

### Community 22 - "Community 22"
Cohesion: 0.40
Nodes (5): Compatibility contracts, Settings keys read by other tools, Preserve callout Markdown, scriptureList syntax, URI params, ScriptureAPI, API exposed only via plugin registry key, Vault-relative path normalization

### Community 23 - "Bible Data Validation"
Cohesion: 0.06
Nodes (43): chapter, TranslationOption, BibleChapterNavigator, CachedTranslation, BibleDataLoader, BibleNoteChapterReference, getNoteEnabledTranslations(), normalizeNotesDirectory() (+35 more)

### Community 24 - "Community 24"
Cohesion: 0.40
Nodes (5): Coding conventions, No innerHTML with variable data, Pure transformation, effects at boundaries, No Ramda or utility dependency for old convention, Preserve short view-loading delays

### Community 26 - "Plugin Manifest"
Cohesion: 0.20
Nodes (9): id, name, version, minAppVersion, description, author, authorUrl, fundingUrl (+1 more)

### Community 28 - "Note Resolution and Display"
Cohesion: 0.11
Nodes (27): settings, ScriptureLinkResolution, VaultFilePath, LinkpathResolver, getNoteTranslations(), joinVaultPath(), getDefaultNoteTranslation(), getRequestedNoteTranslation() (+19 more)

### Community 29 - "Community 29"
Cohesion: 0.60
Nodes (3): ScriptureSidebarUriRequest, isTrue(), parseScriptureSidebarUriRequest()

### Community 35 - "Compatibility Contracts"
Cohesion: 0.08
Nodes (24): Scripture for Obsidian, Features, Installation, From a release, Development, Configuration, Scripture sidebar, Links and consolidated notes (+16 more)

### Community 39 - "Contributing Guide"
Cohesion: 0.40
Nodes (4): Contributing, Development, Reports and proposals, Release checks

### Community 40 - "Sidebar Implementation Plan"
Cohesion: 0.40
Nodes (4): Scripture Sidebar Implementation Plan, Implementation checklist, Decided behavior, Compatibility and verification

## Knowledge Gaps
- **196 isolated node(s):** `{ version, minAppVersion }`, `lock`, `id`, `name`, `version` (+191 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureSettings` connect `Bible Data Validation` to `Bible Data Loading`, `Chapter Translation Navigator`, `Plugin Lifecycle and Commands`, `Reference Formatting`, `Settings Tab and Dialogs`, `Reference-to-Wikilink Conversion`, `Settings Migration v2`, `Settings Definitions Tests`, `Community 18`, `Note Resolution and Display`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `ScriptureSidebarView` connect `Sidebar View` to `Plugin Lifecycle and Commands`, `Reference Formatting`, `Scripture List Source Editing`, `Sidebar Reference Input`, `Bible Data Validation`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Why does `Architecture` connect `Bible Data Validation` to `Agent Workflow Rules`, `Settings Tab and Dialogs`, `Callout Formatter`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `{ version, minAppVersion }`, `lock`, `id` to the rest of the system?**
  _200 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Bible Data Loading` be split into smaller, more focused modules?**
  _Cohesion score 0.07539450613676213 - nodes in this community are weakly interconnected._
- **Should `Plugin Lifecycle and Commands` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Should `Reference Formatting` be split into smaller, more focused modules?**
  _Cohesion score 0.07656341320864991 - nodes in this community are weakly interconnected._
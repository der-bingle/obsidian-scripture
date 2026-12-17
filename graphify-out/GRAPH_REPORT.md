# Graph Report - scripture  (2026-12-17)

## Corpus Check
- 88 files · ~45,165 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 648 nodes · 1498 edges · 31 communities (24 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `952f88e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Scripture list rendering|Scripture list rendering]]
- [[_COMMUNITY_Chapter navigator|Chapter navigator]]
- [[_COMMUNITY_Plugin core Scripture|Plugin core Scripture]]
- [[_COMMUNITY_Bible note titles|Bible note titles]]
- [[_COMMUNITY_Callout formatting|Callout formatting]]
- [[_COMMUNITY_Sidebar view UI|Sidebar view UI]]
- [[_COMMUNITY_Docs and concepts|Docs and concepts]]
- [[_COMMUNITY_Main and sidebar state|Main and sidebar state]]
- [[_COMMUNITY_Package dependencies|Package dependencies]]
- [[_COMMUNITY_Bible data loading|Bible data loading]]
- [[_COMMUNITY_Scripture linking|Scripture linking]]
- [[_COMMUNITY_AGENTS architecture guide|AGENTS architecture guide]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_TypeScript config|TypeScript config]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Settings tab UI|Settings tab UI]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Note switcher modal|Note switcher modal]]
- [[_COMMUNITY_Sidebar plan doc|Sidebar plan doc]]
- [[_COMMUNITY_Contributing guide|Contributing guide]]
- [[_COMMUNITY_Passage reference types|Passage reference types]]
- [[_COMMUNITY_Claude instructions|Claude instructions]]
- [[_COMMUNITY_Copilot instructions|Copilot instructions]]
- [[_COMMUNITY_Esbuild config|Esbuild config]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 34|Community 34]]

## God Nodes (most connected - your core abstractions)
1. `ScriptureSidebarView` - 53 edges
2. `ScriptureSettings` - 43 edges
3. `Scripture` - 42 edges
4. `BibleTranslation` - 40 edges
5. `CalloutFormatter` - 30 edges
6. `BibleDataLoader` - 29 edges
7. `BibleVerse` - 24 edges
8. `ScriptureModal` - 23 edges
9. `ScriptureListRenderer` - 21 edges
10. `resolveScriptureLink()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `src/reference-format.ts`  [EXTRACTED]
  AGENTS.md → src/reference-format.ts
- `ScriptureLinkResolution` --references--> `BibleTranslation`  [EXTRACTED]
  src/scripture-link.ts → src/types.ts
- `LegacyScriptureSettings` --references--> `ReferenceFormat`  [EXTRACTED]
  src/settings-migrations.ts → src/types.ts
- `SettingsMigrationResult` --references--> `ScriptureSettings`  [EXTRACTED]
  src/settings-migrations.ts → src/types.ts
- `setup()` --calls--> `createScriptureAPI()`  [EXTRACTED]
  src/__tests__/scripture-api.test.ts → src/scripture-api.ts

## Import Cycles
- None detected.

## Communities (31 total, 7 thin omitted)

### Community 0 - "Scripture list rendering"
Cohesion: 0.11
Nodes (33): copyListCallout(), pasteListReferences(), createScriptureListRenderContext(), findView(), getListSection(), openListEditor(), replaceListSource(), ScriptureListAction (+25 more)

### Community 1 - "Chapter navigator"
Cohesion: 0.18
Nodes (12): BibleDataLoader, CachedTranslation, BibleDataValidationResult, invalid(), isBibleData(), isNonEmptyString(), isNonNegativeInteger(), isPositiveInteger() (+4 more)

### Community 3 - "Bible note titles"
Cohesion: 0.05
Nodes (25): renderScripturePassage(), renderVerseContent(), ChapterLink, ScriptureSidebarCallbacks, ScriptureSidebarView, CopyAction, formatSidebarCopy(), plainReference() (+17 more)

### Community 4 - "Callout formatting"
Cohesion: 0.12
Nodes (14): CalloutFormatter, buildEnglishAbbrevMap(), formatChapterDisplay(), formatPassageReferenceDisplay(), formatReferenceDisplay(), getBookDisplayName(), getEnglishAbbreviation(), ReferenceDisplayOptions (+6 more)

### Community 5 - "Sidebar view UI"
Cohesion: 0.08
Nodes (17): InsertionTarget, Scripture, ScriptureListRendererCallbacks, cloneScriptureSidebarState(), createInstanceId(), createScriptureSidebarState(), getScriptureSidebarNavigationTarget(), getSidebarDefaultTranslation() (+9 more)

### Community 6 - "Docs and concepts"
Cohesion: 0.11
Nodes (29): getDefaultNoteTranslation(), getEffectiveLinkingStrategy(), getNoteTranslations(), getRequestedNoteTranslation(), getScriptureNoteTitle(), joinVaultPath(), LinkpathResolver, resolveExistingScriptureTarget() (+21 more)

### Community 7 - "Main and sidebar state"
Cohesion: 0.06
Nodes (31): author, dependencies, scripture-references, description, devDependencies, @codemirror/state, @codemirror/view, esbuild (+23 more)

### Community 8 - "Package dependencies"
Cohesion: 0.18
Nodes (9): Architecture, Architecture and refactoring workflow, Coding conventions, Commands, Compatibility contracts, Project, src/reference-format.ts, Release and repository hygiene (+1 more)

### Community 9 - "Bible data loading"
Cohesion: 0.09
Nodes (33): getTestament(), lookupScriptureList(), TranslationLoader, compareReferencesByBookOrder(), formatScriptureListReference(), isValidListReference(), listSourceFormat(), normalizeScriptureListSource() (+25 more)

### Community 10 - "Scripture linking"
Cohesion: 0.20
Nodes (5): NavigateToReference, ScriptureReferenceInputSuggest, getScriptureReferenceSuggestions(), ScriptureReferenceSuggestion, referencesFor()

### Community 11 - "AGENTS architecture guide"
Cohesion: 0.12
Nodes (16): compilerOptions, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, inlineSourceMap, inlineSources, isolatedModules, lib, module (+8 more)

### Community 12 - "Community 12"
Cohesion: 0.07
Nodes (32): BibleChapterNavigator, TranslationOption, TranslationSelectorModal, getBibleNoteTranslation(), getNoteEnabledTranslations(), isBibleNoteFile(), normalizeNotesDirectory(), BibleVerseDisplayManager (+24 more)

### Community 13 - "Community 13"
Cohesion: 0.14
Nodes (13): 09:40 · 4F baseline, 09:44 · Work in progress, 09:45 · Verification and settings, 09:48 · Release and title maintenance, 12:33 Central · One-time continuation, 12:36 · Insert, settings and lifecycle, 12:39 · Lookup and editor state, 12:45 Central · Final verification (+5 more)

### Community 15 - "Community 15"
Cohesion: 0.15
Nodes (12): 3A follow-up · Reuse resolved book metadata, 3A · Shared passage lookup, 3B · List source editing, 3C · Compatibility, Adding to the current note, Maintenance decisions, Navigation and display, Phase handoff (+4 more)

### Community 16 - "Settings tab UI"
Cohesion: 0.20
Nodes (9): author, authorUrl, description, fundingUrl, id, isDesktopOnly, minAppVersion, name (+1 more)

### Community 17 - "Community 17"
Cohesion: 0.30
Nodes (3): ScriptureListRenderContext, ScriptureListRenderer, ProcessedReference

### Community 20 - "Sidebar plan doc"
Cohesion: 0.33
Nodes (5): Architecture and compatibility, Editor and device checks, Release operations, Technical debt, Upstream baseline

### Community 21 - "Contributing guide"
Cohesion: 0.40
Nodes (4): Compatibility and verification, Decided behavior, Implementation checklist, Scripture Sidebar Implementation Plan

### Community 22 - "Passage reference types"
Cohesion: 0.13
Nodes (5): FileSuggest, FolderSuggest, VaultPathSuggest, SubmitTranslation, TranslationModal

### Community 23 - "Claude instructions"
Cohesion: 0.40
Nodes (4): Contributing, Development, Release checks, Reports and proposals

### Community 24 - "Copilot instructions"
Cohesion: 0.12
Nodes (15): Commands, Configuration, Contributing and releases, Development, Features, From a release, Installation, Obsidian URI (+7 more)

### Community 29 - "Community 29"
Cohesion: 0.13
Nodes (16): BibleNoteChapterReference, getBibleNoteChapterReference(), getEditorLinkAt(), getHoverLink(), getScriptureHoverRange(), registerScriptureLinkInterceptor(), getScriptureLinkVerse(), isPlainScriptureClick() (+8 more)

### Community 32 - "Community 32"
Cohesion: 0.60
Nodes (3): isTrue(), parseScriptureSidebarUriRequest(), ScriptureSidebarUriRequest

## Knowledge Gaps
- **159 isolated node(s):** `{ version, minAppVersion }`, `lock`, `id`, `name`, `version` (+154 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureSidebarView` connect `Bible note titles` to `Chapter navigator`, `Scripture linking`, `Community 12`, `Sidebar view UI`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Why does `ScriptureSettings` connect `Community 12` to `Scripture list rendering`, `Chapter navigator`, `Bible note titles`, `Callout formatting`, `Sidebar view UI`, `Docs and concepts`, `Bible data loading`, `Community 17`, `Community 29`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `Scripture` connect `Sidebar view UI` to `Chapter navigator`, `Bible note titles`, `Callout formatting`, `Docs and concepts`, `Community 12`, `TypeScript config`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `{ version, minAppVersion }`, `lock`, `id` to the rest of the system?**
  _159 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Scripture list rendering` be split into smaller, more focused modules?**
  _Cohesion score 0.10801393728222997 - nodes in this community are weakly interconnected._
- **Should `Bible note titles` be split into smaller, more focused modules?**
  _Cohesion score 0.05462962962962963 - nodes in this community are weakly interconnected._
- **Should `Callout formatting` be split into smaller, more focused modules?**
  _Cohesion score 0.12312312312312312 - nodes in this community are weakly interconnected._
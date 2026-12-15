# Graph Report - scripture  (2026-12-09)

## Corpus Check
- 64 files · ~33,479 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 633 nodes · 1343 edges · 29 communities (20 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a092f6e5`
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
- [[_COMMUNITY_Reference input suggest|Reference input suggest]]
- [[_COMMUNITY_TypeScript config|TypeScript config]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Settings tab UI|Settings tab UI]]
- [[_COMMUNITY_Plugin manifest|Plugin manifest]]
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

## God Nodes (most connected - your core abstractions)
1. `Scripture` - 63 edges
2. `ScriptureListRenderer` - 59 edges
3. `ScriptureSidebarView` - 45 edges
4. `BibleTranslation` - 44 edges
5. `ScriptureSettings` - 37 edges
6. `BibleVerse` - 29 edges
7. `CalloutFormatter` - 27 edges
8. `BibleDataLoader` - 23 edges
9. `ScriptureModal` - 23 edges
10. `BibleNoteTitleManager` - 19 edges

## Surprising Connections (you probably didn't know these)
- `src/settings-migrations.ts` --semantically_similar_to--> `src/scripture-list-parser.ts`  [INFERRED] [semantically similar]
  AGENTS.md → src/scripture-list-parser.ts
- `Architecture` --references--> `src/bible-data-loader.ts`  [EXTRACTED]
  AGENTS.md → src/bible-data-loader.ts
- `Architecture` --references--> `src/bible-note-utils.ts`  [EXTRACTED]
  AGENTS.md → src/bible-note-utils.ts
- `Architecture` --references--> `src/reference-format.ts`  [EXTRACTED]
  AGENTS.md → src/reference-format.ts
- `src/callout-formatter.ts` --conceptually_related_to--> `src/reference-format.ts`  [INFERRED]
  AGENTS.md → src/reference-format.ts

## Import Cycles
- None detected.

## Communities (29 total, 9 thin omitted)

### Community 0 - "Scripture list rendering"
Cohesion: 0.05
Nodes (24): ParsedScriptureListEntry, parseScriptureListInput(), CodeBlockCursorTarget, createScriptureListRenderContext(), escapeRegExp(), MarkdownViewWithSetMode, parseReferenceAndTranslationFromTranslations(), ScriptureListAction (+16 more)

### Community 1 - "Chapter navigator"
Cohesion: 0.60
Nodes (3): isTrue(), parseScriptureSidebarUriRequest(), ScriptureSidebarUriRequest

### Community 2 - "Plugin core Scripture"
Cohesion: 0.06
Nodes (28): BibleChapterNavigator, TranslationOption, TranslationSelectorModal, BibleLeafInfo, ManagedLeafTitle, BibleNoteChapterReference, BibleNoteInfo, getBibleNoteChapterKey() (+20 more)

### Community 3 - "Bible note titles"
Cohesion: 0.10
Nodes (3): ScriptureSidebarView, BibleBook, BibleChapter

### Community 4 - "Callout formatting"
Cohesion: 0.11
Nodes (17): CalloutFormatter, InsertionTarget, buildEnglishAbbrevMap(), formatChapterDisplay(), formatPassageReferenceDisplay(), formatReferenceDisplay(), getBookDisplayName(), getEnglishAbbreviation() (+9 more)

### Community 5 - "Sidebar view UI"
Cohesion: 0.06
Nodes (21): AppWithPlugins, Scripture, registerScriptureHover(), ScriptureNoteSuggestion, cloneScriptureSidebarState(), createInstanceId(), createScriptureSidebarState(), getScriptureSidebarNavigationTarget() (+13 more)

### Community 6 - "Docs and concepts"
Cohesion: 0.11
Nodes (29): getDefaultNoteTranslation(), getEffectiveLinkingStrategy(), getNoteTranslations(), getRequestedNoteTranslation(), getScriptureNoteTitle(), joinVaultPath(), LinkpathResolver, resolveExistingScriptureTarget() (+21 more)

### Community 7 - "Main and sidebar state"
Cohesion: 0.06
Nodes (31): author, dependencies, scripture-references, description, devDependencies, @codemirror/state, @codemirror/view, esbuild (+23 more)

### Community 8 - "Package dependencies"
Cohesion: 0.09
Nodes (25): Architecture, src/bible-data-loader.ts, src/bible-note-utils.ts, BRAT main-vault deploy, src/callout-formatter.ts, Chapter-note frontmatter IDs, Coding conventions, Commands (+17 more)

### Community 9 - "Bible data loading"
Cohesion: 0.11
Nodes (22): Canonical release design, Compatibility shim isolation, Desktop and mobile validation, CSS fixture validation matrix, Technical debt definition of done, Minimum Obsidian version 1.9.0, Single-responsibility plugin shell, Reproducible attested release (+14 more)

### Community 10 - "Scripture linking"
Cohesion: 0.20
Nodes (5): NavigateToReference, ScriptureReferenceInputSuggest, getScriptureReferenceSuggestions(), ScriptureReferenceSuggestion, referencesFor()

### Community 11 - "AGENTS architecture guide"
Cohesion: 0.12
Nodes (16): compilerOptions, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, inlineSourceMap, inlineSources, isolatedModules, lib, module (+8 more)

### Community 16 - "Settings tab UI"
Cohesion: 0.20
Nodes (9): author, authorUrl, description, fundingUrl, id, isDesktopOnly, minAppVersion, name (+1 more)

### Community 17 - "Plugin manifest"
Cohesion: 0.24
Nodes (3): FileSuggest, FolderSuggest, VaultPathSuggest

### Community 20 - "Sidebar plan doc"
Cohesion: 0.33
Nodes (5): Compatibility-sensitive work, CSS and release operations, Deferred architecture, Technical debt, Upstream baseline

### Community 21 - "Contributing guide"
Cohesion: 0.40
Nodes (4): Compatibility and verification, Decided behavior, Implementation checklist, Scripture Sidebar Implementation Plan

### Community 22 - "Passage reference types"
Cohesion: 0.09
Nodes (29): BibleDataLoader, BibleDataValidationResult, invalid(), isBibleData(), isNonEmptyString(), isNonNegativeInteger(), isPositiveInteger(), isRecord() (+21 more)

### Community 23 - "Claude instructions"
Cohesion: 0.50
Nodes (3): Contributing, Development, Reports and proposals

### Community 24 - "Copilot instructions"
Cohesion: 0.11
Nodes (17): Commands, Configuration, Contributing and releases, Development, Features, From a release, Installation, Native modifier and middle-click opening (+9 more)

## Knowledge Gaps
- **126 isolated node(s):** `id`, `name`, `version`, `minAppVersion`, `description` (+121 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScriptureListRenderer` connect `Scripture list rendering` to `Plugin core Scripture`, `Callout formatting`, `Sidebar view UI`, `Passage reference types`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Why does `Scripture` connect `Sidebar view UI` to `Plugin core Scripture`, `Callout formatting`, `Community 12`, `TypeScript config`, `Passage reference types`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `ScriptureSidebarView` connect `Bible note titles` to `Scripture linking`, `Sidebar view UI`, `Passage reference types`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **What connects `id`, `name`, `version` to the rest of the system?**
  _132 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Scripture list rendering` be split into smaller, more focused modules?**
  _Cohesion score 0.05058717253839205 - nodes in this community are weakly interconnected._
- **Should `Plugin core Scripture` be split into smaller, more focused modules?**
  _Cohesion score 0.05505952380952381 - nodes in this community are weakly interconnected._
- **Should `Bible note titles` be split into smaller, more focused modules?**
  _Cohesion score 0.09634146341463415 - nodes in this community are weakly interconnected._
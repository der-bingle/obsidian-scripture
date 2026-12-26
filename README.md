# Scripture for Obsidian

Scripture is an Obsidian plugin for inserting Bible passages, opening chapter notes, switching between translations, and rendering reference lists from local Bible data.

The plugin works locally. It does not make network requests, collect analytics, or transmit vault contents.

## Features

- Insert a passage as a Scripture callout or plain text, with a live preview.
- Insert only a linked scripture reference.
- Configure multiple local Bible translations and choose the default translation.
- Read local translations in one or more independently navigable Scripture sidebars.
- Open a scripture chapter note from typed, selected, or clipboard text.
- Switch an open chapter note to the corresponding chapter in another translation.
- Control verse-number display for Bible notes, sidebars and hover previews.
- Render interactive `scriptureList` code blocks with folding, highlighting, editing, pasting, and copyable callouts.
- Choose full book names, abbreviations with or without a period, or chapter-and-verse-only display.

## Installation

### From a release

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/der-bingle/obsidian-scripture/releases/latest).
2. Place the files in `<vault>/.obsidian/plugins/obsidian-scripture/`.
3. Reload Obsidian and enable **Scripture** under **Settings → Community plugins**.

### Development

```sh
npm install
npm run dev
```

The watch build writes `main.js` at the repository root. Reload Obsidian after rebuilding the plugin.

Useful checks:

```sh
npm run lint
npm run test
npm run build
npm run check
```

## Configuration

Open **Settings → Scripture** and choose **Translations** to add one or more translations. Each translation needs:

- The vault-relative path to its Bible JSON file (**Bible data file**).
- A short **Abbreviation** such as `CSB` or `NLT`.
- A **Full name**.
- Optionally, **Chapter notes** turned on, with the vault-relative **Chapter notes folder** that contains them.

On the Translations page, select **Add translation** to add one. Tap a translation to edit it. **Remove** is inside the edit dialog and asks for confirmation first. Use the refresh button to check every translation file again. Every setting is listed under [Settings reference](#settings-reference).

Translation data uses this shape:

```json
{
  "translation": "CSB",
  "books": [
    {
      "id": "JHN",
      "title": "John",
      "bookNumber": 43,
      "testament": "New Testament",
      "abbreviations": ["Jn", "Jhn"],
      "chapters": [
        {
          "id": "JHN.003",
          "book": "John",
          "chapter": 3,
          "verseCount": 36,
          "wordCount": 0,
          "verses": [
            {
              "id": "JHN.3.16",
              "book": "John",
              "chapter": 3,
              "verse": 16,
              "content": ["For God loved the world in this way…"],
              "newParagraph": false,
              "poetry": false
            }
          ]
        }
      ]
    }
  ]
}
```

For a chapter with a superscription, put its text in the optional chapter-level `heading` array of strings. The sidebar displays it above the numbered verses.

Bible chapter notes are recognized by their configured directory. Translation switching uses a frontmatter `id` such as `JHN.003` to locate the same chapter in another translation.

### Scripture sidebar

Set **Link destination** to **Sidebar** under **Links** to route ordinary chapter-note links, such as `[[Romans 12#12]]`, to the sidebar on click or tap. Links remain normal Obsidian links for backlinks and graph relationships. Modifier-click and middle-click retain native note opening. This applies in Reading view and Live Preview to configured Bible notes with chapter IDs; unsupported headings and unresolved links retain native behavior. The setting defaults to **Chapter note**.

Choose a **New sidebar translation** under **Sidebar**. The ribbon and **Open sidebar** command reveal the most recently used sidebar. **Open new sidebar** clones its translation, chapter, and reading position into another split so two translations can be compared directly. Sidebars retain independent state and do not automatically follow open notes.

Tap the title to browse all books, then choose a chapter. You can also start typing a new reference immediately or use **Open sidebar from clipboard** on the toolbar. The input accepts full names, abbreviations, punctuation variants and references within surrounding text. Use the arrow keys to choose a suggestion, Enter to open it or Tab to fill it in and keep typing. A verse reference takes you to the starting verse. Select the translation beside the title to change translations. **More → Scripture settings** opens the plugin's settings.

Use the chapter links above or below the passage to read in sequence. **Back** and **Forward** restore earlier locations, including the translation and reading position, for as long as that sidebar stays open. **Reading preferences** adjusts the text size from 75% to 200% of the configured size and can override **Reading verse numbers** for that sidebar. Until you choose an override, the sidebar follows **Reading verse numbers** under **Sidebar**.

Select text to switch the toolbar from icons to words. The reference floating above it shows which complete verses the actions use. **Text**, **Callout** and **Ref** copy the passage, a formatted callout or the plain reference. **Callout** follows **Inserted verse numbers**. **Link** copies a link to the selected verses or, with no selection, to the open chapter. Choose **Clear** or press Escape to remove the selection.

**Add** appends the selected reference to the first `scriptureList` in the current editable Markdown note. The list uses its default translation. Without a selection, **More → Add** focuses the editor and leaves the cursor after a prompt such as `John 3:`. Type the verse or range and move outside the block to let your formatting and sorting settings take effect.

Add stays disabled in Reading view, while Obsidian indexes your edits, or when Obsidian cannot confirm the first list's boundaries. If a nested list is ambiguous, put its fenced block on its own outside the list item.

Sidebar Scripture text inherits the theme's text font, size, and line height by default and is centered within a maximum reading width of `65ch`. Native copy still copies the exact words you select, including through keyboard shortcuts, desktop contextual menus and mobile long-press selection.

In **Style Settings → Scripture → Sidebar**, adjust passage text, reading layout and the passage heading. **Heading alignment** centers the reference by default or aligns it with the left edge of the passage. **Scripture lists**, **Chapter notes** and **Verse numbers** have their own sections under **Scripture**.

Use **Open current chapter in sidebar** from a recognized chapter note to move the most recently used sidebar to that chapter. If none is open, the command creates one using the **New sidebar translation**.

The last reading position of each sidebar is stored on the device, not in the synced plugin settings.

### Links and consolidated notes

The **Links** settings choose both the note translation and path style used by generated links:

- **Link path** set to **Full path** produces links such as `[[Bible/James 5#19]]` from the selected translation's notes directory.
- **Link path** set to **Note name only** produces `[[James 5#19]]`. Use this only when chapter-note basenames are unique in the vault; otherwise Obsidian may resolve the link ambiguously.

To retain a single canonical note set while reading other translations from JSON:

1. Move the retained chapter notes manually to their shared directory, such as `Bible/`.
2. Set that translation's **Chapter notes folder** to `Bible`.
3. Turn off **Chapter notes** for JSON-only comparison translations.
4. Set **Link path** to **Note name only** if unqualified links are desired and note names are unique.

The plugin does not move or rewrite existing notes or Markdown automatically.

Use **Convert references to wikilinks** to convert Scripture references in the active note, or only the current selection when text is selected. Generated links use **Link text**, **Target translation** and **Link path**. Frontmatter, code, existing wikilinks, and Markdown links are left unchanged, so the command can be run again safely.

Hovering a chapter-note link shows the passage. Turn off **Hover previews** to use Obsidian's own page preview instead.

## Settings reference

Settings appear under **Settings → Scripture** in this order. Sections other than Translations appear once at least one translation is configured.

### Translations

| Setting | What it does | Default |
| --- | --- | --- |
| **Default translation** | Used when a reference does not name one: inserting, lists, links and other plugins. | The first translation you add |
| **Translations** | Opens the page where you add, edit and remove translations. Each shows a Default badge, whether it has chapter notes, and any file problem. | None |
| **Translation in references** | Whether callout titles, links and lists name the translation: Always, Except the default or Never. | Except the default |

### Sidebar

| Setting | What it does | Default |
| --- | --- | --- |
| **New sidebar translation** | The translation used by the first sidebar and whenever a link or command opens one. | The first translation you add |
| **Reading verse numbers** | Verse numbers in sidebars, chapter notes and hover previews: None, First in each paragraph or All. Each sidebar can override this under **Reading preferences**. | First in each paragraph |

Each sidebar's **More** menu has **Scripture settings**, which opens this tab.

### Inserted passages

| Setting | What it does | Default |
| --- | --- | --- |
| **Format** | The starting choice in Insert: Callout or Plain text. You can change it each time. | Callout |
| **Callout title** | How the reference reads in the callout title: Full book name, Abbreviation, Abbreviation with period or Chapter and verse only. | Full book name |
| **Inserted verse numbers** | Verse numbers in inserted and copied passages: None, All or All but the first. Also used by Copy callout in sidebars and lists, and by callouts other plugins request through the API. | None |
| **Callout folding** | Whether the callout can collapse: Not foldable, Foldable, open or Foldable, closed. | Not foldable |
| **Verse links** | Adds a hidden link to every verse in a range, so each verse gets a backlink. | Off |

### Links

| Setting | What it does | Default |
| --- | --- | --- |
| **Link text** | How generated links read: Full book name, Abbreviation, Abbreviation with period or Chapter and verse only. Also used by Convert references to wikilinks. | Abbreviation |
| **Target translation** | Which translation's chapter notes links point to: Default translation or Passage's translation. Needs two translations with chapter notes. | Default translation |
| **Link path** | Full path or Note name only. Use Note name only when every chapter note name is unique. | Full path |
| **Link destination** | Where a chapter-note link opens when clicked: Chapter note or Sidebar. Modifier-click and middle-click always open the note. | Chapter note |
| **Hover previews** | Shows the passage when you hover over a chapter-note link. Turn off to use Obsidian's page preview instead. | On |

### Scripture lists

| Setting | What it does | Default |
| --- | --- | --- |
| **Reference column** | How references look in rendered lists: Full book name, Abbreviation, Abbreviation with period or Chapter and verse only. Your note keeps what you typed. | Full book name |
| **Reference destination** | Where a list reference opens: Chapter note or Sidebar. Modifier-click always opens the note. | Chapter note |
| **Source formatting** | Rewrites references in the list's source to one style when you leave the block. | Off |
| **Source book names** | The style used for rewritten references: Full book name, Abbreviation or Abbreviation with period. Shown when Source formatting is on. | Abbreviation |
| **Source line order** | As written or Book order, which adds a blank line between the testaments. Shown when Source formatting is on. | As written |

### Appearance

| Setting | What it does | Default |
| --- | --- | --- |
| **Fonts, colors and spacing** | Opens Style Settings when that plugin is enabled. Otherwise it asks you to install it. | None |

### Renamed settings

Settings migrate automatically when you update. The minimum Obsidian version is now 1.15.1.

| Old name | New name (section) |
| --- | --- |
| Default insert Scripture format | Format (Inserted passages) |
| Callout reference format | Callout title (Inserted passages) |
| Include verse numbers when inserting and the Scripture callouts Verse numbers | Inserted verse numbers (Inserted passages). These are now one setting that also governs Copy callout in sidebars and lists, and callouts from the API. |
| Translation display | Translation in references (Translations) |
| Include hidden links to all verses in ranges | Verse links (Inserted passages) |
| Link reference format | Link text (Links) |
| Link translation | Target translation (Links) |
| Link path format | Link path (Links) |
| Open Scripture links in sidebar | Link destination (Links) |
| Default sidebar translation | New sidebar translation (Sidebar) |
| Show verse numbers and Verse number display mode | Reading verse numbers (Sidebar) |
| Scripture list reference format | Reference column (Scripture lists) |
| Reference click action | Reference destination (Scripture lists) |
| Reformat Scripture list source | Source formatting (Scripture lists) |
| Scripture list source reference format | Source book names (Scripture lists) |
| Reorder Scripture list source | Source line order (Scripture lists) |

**Hover previews** is new.

## Commands

Command IDs remain stable for hotkeys and integrations.

| Command | ID |
| --- | --- |
| Insert | `insert-scripture` |
| Insert link | `insert-scripture-link` |
| Convert references to wikilinks | `convert-scripture-references-to-wikilinks` |
| Open note | `open-scripture-note` |
| Open from clipboard | `open-scripture-from-clipboard` |
| Open sidebar from clipboard | `open-scripture-sidebar-from-clipboard` |
| Open chapter in other translation | `open-chapter-in-translation` |
| Open sidebar | `open-scripture-sidebar` |
| Open new sidebar | `open-new-scripture-sidebar` |
| Open current chapter in sidebar | `open-current-chapter-in-scripture-sidebar` |
| Toggle verse numbers | `toggle-verse-numbers` |
| Show first verse only | `show-first-verse-only` |
| Show all verse numbers | `show-all-verse-numbers` |

## Scripture lists

Use one reference per line:

````markdown
```scriptureList
John 3:16
- Romans 8:28-30
* Psalm 23:1-6
```
````

Prefixing a line with `- ` or `* ` highlights that row. The rendered list can edit its source, append a blank entry, paste references from the clipboard, and copy a passage as a callout. Optional **Source formatting** settings can normalize and reorder the source. Copying a callout follows **Inserted verse numbers**. The table can hide book names. Stored references retain a book name or abbreviation and the requested range, even if the translation omits a verse.

Under **Scripture lists**, **Reference destination** chooses whether reference-column links open their configured chapter notes or navigate the most recently used Scripture sidebar. Sidebar navigation preserves the sidebar's current translation and opens the first verse in the list reference. If no sidebar is open, the plugin creates one with the **New sidebar translation**. When sidebar navigation is selected, `Cmd`-click on macOS or `Ctrl`-click on Windows and Linux still opens the chapter note in a new tab.

## Public API

Use `app.plugins.plugins['obsidian-scripture']?.api`. Update any integrations using the retired `scripture` registry key.

```js
const scripture = app.plugins.plugins['obsidian-scripture']?.api;

const primary = scripture?.getPrimaryTranslation();
const translations = scripture?.getAvailableTranslations();
const csb = scripture?.getTranslationSettings('CSB');
const link = scripture?.formatVerseReference('John', 3, 16, 'CSB');
const parsed = scripture?.parseScriptureReference('John 3:16 CSB');
const normalized = scripture?.normalizeBookName('1 Cor');
const target = await scripture?.resolveScriptureNote('John 3:16 NLT');
await scripture?.openScriptureNote('John 3:16 NLT');
const callout = await scripture?.getScriptureCallout('Luke 15:1-2');
```

### Contract version 2

`api.version` is `2`. Check it before using the members below.

`getPreferences()` returns a new, deeply frozen object on each call:

```js
{
  defaultTranslation,   // 'CSB'
  translationDisplay,   // 'always' | 'except-default' | 'never'
  readingVerseNumbers,  // 'none' | 'first' | 'all'
  links: { textFormat, pathFormat, targetTranslation, destination },
  inserts: { format, calloutTitleFormat, verseNumbers, calloutFolding, calloutVerseLinks },
  lists: { referenceFormat, referenceDestination },
}
```

`links.targetTranslation` is the effective value, so it is `'default'` unless two or more translations have chapter notes.

`formatLinks(references, options)` builds wikilinks to chapter notes with the user's link settings. It never throws for a single reference. Each result has `reference`, `link` and, when the link could not be built, `error`. `options.translation` and `options.displayText` apply to every reference in the call.

```js
const results = await scripture?.formatLinks(['John 3:16', 'Romans 8:28-30 NLT']);
// [{ reference: 'John 3:16', link: '[[Bible/John 3#16|Jn 3:16]]' }, ...]
```

Callouts from `getScriptureCallout()` and `getScriptureCallouts()` follow the user's **Inserted verse numbers** setting unless `includeVerseNumbers` is passed.

`getAvailableTranslations()` and `getTranslationSettings()` return frozen copies. Changing them has no effect on the settings.

Members change only with a version bump. Read preferences through the API rather than from `data.json`, whose keys are not a public contract.

### Obsidian URI

Open a Scripture note through:

```text
obsidian://scripture/open-scripture-note?reference=John%203%3A16%20NLT
```

Open the same reference in the Scripture sidebar through:

```text
obsidian://scripture/open-scripture-sidebar?reference=John%203%3A16
```

The sidebar URI navigates the most recently used sidebar and preserves its current translation. If no sidebar is open, it creates one with the **New sidebar translation**. Add `translation=NLT` to select a translation explicitly or `newSidebar=true` to open the reference in a new Scripture sidebar. `newLeaf=true` is also accepted as an alias for `newSidebar=true`.

Both actions accept these reference parameters:

- `reference`, `ref`, or `q`: scripture input.

The note action additionally accepts `newLeaf=true` or `newLeaf=1` to open in a new leaf.

The sidebar URI can also be used as a Markdown action link:

```markdown
[John 3:16](obsidian://scripture/open-scripture-sidebar?reference=John%203%3A16)
```

## Privacy and permissions

- Translation JSON and chapter notes are read from the vault.
- `scriptureList` source can be updated when its normalization or edit actions are used.
- Clipboard access occurs only when the user invokes a paste, copy, or clipboard-opening action.
- No account, payment, telemetry, or external service is required.

## Contributing and releases

See [CONTRIBUTING.md](CONTRIBUTING.md) for development expectations. Version history and release assets are available on [GitHub Releases](https://github.com/der-bingle/obsidian-scripture/releases).

## Support and license

Scripture is licensed under the [MIT License](LICENSE). Development can be supported through [Buy Me a Coffee](https://buymeacoffee.com/derbingle).

import type { PassageReference } from 'scripture-references';

// Core Bible data structure interfaces
export interface BibleVerse {
	id: string;
	book: string;
	chapter: number;
	verse: number;
	content: string[];
	newParagraph?: boolean | null;
	poetry?: boolean | null;
}

export interface BibleData {
	translation: string;
	books: BibleBook[];
}

export interface BibleBook {
	id: string;
	title: string;
	bookNumber: number;
	testament: string;
	abbreviations: string[];
	chapters: BibleChapter[];
}

export interface BibleChapter {
	id: string;
	book: string;
	chapter: number;
	verseCount: number;
	wordCount: number;
	heading?: string[] | null;
	verses: BibleVerseData[];
}

export interface BibleVerseData {
	id: string;
	book: string;
	chapter: number;
	verse: number;
	content: string[];
	newParagraph?: boolean;
	poetry?: boolean;
}

// Translation configuration. `name`, `availableAsNotes` and `notesDirectory` are read by
// other plugins through the API and by atomwise from data.json, so they keep these names.
export interface BibleTranslation {
	name: string;
	fullName: string;
	filePath: string;
	availableAsNotes?: boolean;
	notesDirectory?: string;
}

export type ReferenceFormat = 'full-name' | 'standard-abbrev' | 'english-abbrev' | 'chapter-verse';
/** Verse numbers shown while reading: chapter notes, sidebars and hover previews. */
export type VerseNumberDisplay = 'none' | 'first' | 'all';
/** Verse numbers written into inserted or copied passages, including API callouts. */
export type InsertVerseNumbers = 'none' | 'all' | 'all-but-first';
export type InsertFormat = 'callout' | 'plain-text';
export type TranslationDisplay = 'never' | 'always' | 'except-default';
export type CalloutFolding = 'not-foldable' | 'foldable-expanded' | 'foldable-collapsed';
export type LinkPathFormat = 'configured-path' | 'basename';
export type LinkTargetTranslation = 'default' | 'passage';
/** Where a clicked chapter link or list reference opens. */
export type ReferenceDestination = 'note' | 'sidebar';
export type ListSourceOrder = 'as-written' | 'book';
export type ScriptureSidebarSide = 'left' | 'right';

export interface ScriptureSidebarState {
	instanceId: string;
	textScale: number;
	verseNumbers?: VerseNumberDisplay;
	translation: string;
	bookId: string;
	chapter: number;
	anchorVerse: number;
	anchorOffset: number;
	side: ScriptureSidebarSide;
	lastUsedAt: number;
}

export const SETTINGS_VERSION = 2;

// Stored in data.json. Keys follow the settings tab's sections. Device-local state, such as the
// last sidebar position, lives in app local storage instead.
export interface ScriptureSettings {
	settingsVersion: typeof SETTINGS_VERSION;

	// Translations
	translations: BibleTranslation[];
	defaultTranslation: string;
	translationDisplay: TranslationDisplay;

	// Sidebar
	sidebarDefaultTranslation: string;
	readingVerseNumbers: VerseNumberDisplay;

	// Inserted passages
	insertFormat: InsertFormat;
	calloutTitleFormat: ReferenceFormat;
	insertVerseNumbers: InsertVerseNumbers;
	calloutFolding: CalloutFolding;
	calloutVerseLinks: boolean;

	// Links
	linkTextFormat: ReferenceFormat;
	linkTargetTranslation: LinkTargetTranslation;
	linkPathFormat: LinkPathFormat;
	linkDestination: ReferenceDestination;
	hoverPreviews: boolean;

	// Scripture lists
	listReferenceFormat: ReferenceFormat;
	listReferenceDestination: ReferenceDestination;
	listSourceFormatting: boolean;
	listSourceReferenceFormat: ReferenceFormat;
	listSourceOrder: ListSourceOrder;
}

export const DEFAULT_SETTINGS: ScriptureSettings = {
	settingsVersion: SETTINGS_VERSION,
	translations: [],
	defaultTranslation: '',
	translationDisplay: 'except-default',
	sidebarDefaultTranslation: '',
	readingVerseNumbers: 'first',
	insertFormat: 'callout',
	calloutTitleFormat: 'full-name',
	insertVerseNumbers: 'none',
	calloutFolding: 'not-foldable',
	calloutVerseLinks: false,
	linkTextFormat: 'standard-abbrev',
	linkTargetTranslation: 'default',
	linkPathFormat: 'configured-path',
	linkDestination: 'note',
	hoverPreviews: true,
	listReferenceFormat: 'full-name',
	listReferenceDestination: 'note',
	listSourceFormatting: false,
	listSourceReferenceFormat: 'standard-abbrev',
	listSourceOrder: 'as-written',
};

// Modal callback type
export type OnSubmitCallback = (
	reference: string,
	verses: BibleVerse[],
	translation: string,
	verseNumbers: InsertVerseNumbers,
	insertFormat: InsertFormat,
	referenceFormat: ReferenceFormat
) => void;

// Scripture list renderer interface
export interface ProcessedReference {
	originalInput: string;
	parsedReference: string;
	translation: string;
	highlighted?: boolean;
	highlightMarker?: string;
	hasExplicitTranslation?: boolean;
	sourcePassage?: PassageReference;
	verses?: BibleVerse[];
	testament?: 'OLD' | 'NEW';
	bookNumber?: number;
	bookId?: string;
	isChapterReference?: boolean;
	error?: string;
}

// Public API interface for plugin interoperability
export interface ScriptureAPI {
	/**
	 * Version of the read contract. Members of this interface only change with a version bump.
	 * Arrived in contract version 2.
	 */
	readonly version: number;

	/**
	 * The user's preferences, mapped to stable public names that are decoupled from storage keys.
	 * Returns a freshly built, deeply frozen copy on every call.
	 * Arrived in contract version 2.
	 */
	getPreferences(): ScripturePreferences;

	/**
	 * Build wikilinks to chapter notes using the user's link settings (target translation, path
	 * format and link text format). Never throws for individual failures: unresolvable references,
	 * or vaults with no chapter notes, come back with a null link and an error message.
	 * Arrived in contract version 2.
	 * @param references - Scripture reference inputs; a translation suffix such as "John 3:16 CSB" is honored
	 * @param options - Optional overrides applied to every reference
	 */
	formatLinks(references: string[], options?: ScriptureLinkOptions): Promise<ScriptureLinkResult[]>;

	/**
	 * Get the currently configured primary/default translation
	 * @returns The translation object, or null if none configured
	 */
	getPrimaryTranslation(): BibleTranslation | null;

	/**
	 * Get all configured Bible translations
	 * @returns Primary translation first, followed by all others alphabetically by short name
	 */
	getAvailableTranslations(): BibleTranslation[];

	/**
	 * Get settings for a specific translation
	 * @param translationId - The translation ID to look up
	 * @returns Translation object if found, null otherwise
	 */
	getTranslationSettings(translationId: string): BibleTranslation | null;

	/**
	 * Format a verse reference into proper Obsidian link format
	 * @param book - Book name or abbreviation
	 * @param chapter - Chapter number
	 * @param verse - Optional verse number
	 * @param translation - Optional translation ID (uses primary if not provided)
	 * @returns Formatted Obsidian link string
	 */
	formatVerseReference(book: string, chapter: number, verse?: number, translation?: string): string;

	/**
	 * Parse scripture references from text
	 * @param text - Text to parse for scripture references
	 * @returns Object with parsed reference and detected translation
	 */
	parseScriptureReference(text: string): { reference: string; translation: string | null };

	/**
	 * Normalize book name variations and abbreviations to standard form
	 * @param bookName - Book name or abbreviation to normalize
	 * @returns Normalized book name, or original if not recognized
	 */
	normalizeBookName(bookName: string): string;

	/**
	 * Resolve scripture input to a chapter note target without opening it.
	 * @param input - Scripture reference input (e.g., "John 3:16 NLT")
	 * @returns Resolved target metadata or null when no chapter note can be resolved
	 */
	resolveScriptureNote(input: string): Promise<{ reference: string; translation: string; path: string; anchor?: string } | null>;

	/**
	 * Parse and open a scripture chapter note.
	 * @param input - Scripture reference input (e.g., "John 3:16 NLT")
	 * @param options - Optional open behavior
	 * @returns true when a note was opened, false otherwise
	 */
	openScriptureNote(input: string, options?: { openInNewLeaf?: boolean; silent?: boolean }): Promise<boolean>;

	/**
	 * Build a formatted scripture callout block without touching an editor.
	 * Applies the user's current callout settings (verse numbers, folding,
	 * reference format, hidden links) unless explicitly overridden.
	 * @param reference - Scripture reference input (e.g., "Luke 15:1-2", "John 3:16 NLT")
	 * @param options - Optional overrides; omitted values fall back to settings
	 * @returns The callout text, or null when the reference cannot be resolved
	 */
	getScriptureCallout(reference: string, options?: ScriptureCalloutOptions): Promise<string | null>;

	/**
	 * Batch form of {@link ScriptureAPI.getScriptureCallout}.
	 * Never throws for individual failures — unresolvable references come back
	 * with a null callout and an error message.
	 * @param references - Scripture reference inputs
	 * @param options - Optional overrides applied to every reference
	 */
	getScriptureCallouts(references: string[], options?: ScriptureCalloutOptions): Promise<ScriptureCalloutResult[]>;
}

export interface ScriptureCalloutOptions {
	/** Translation name (e.g., "CSB"). Defaults to the reference's own suffix, then the default translation. */
	translation?: string;
	/** Force verse numbers on or off. Omit to follow the `insertVerseNumbers` setting. */
	includeVerseNumbers?: boolean;
	/** Override the callout reference format. Omit to use `calloutTitleFormat`. */
	referenceFormat?: ReferenceFormat;
}

export interface ScriptureCalloutResult {
	/** The reference as supplied by the caller */
	reference: string;
	/** The formatted callout, or null when the reference could not be resolved */
	callout: string | null;
	/** Why the reference failed to resolve, when applicable */
	error?: string;
}

export interface ScriptureLinkOptions {
	/** Translation name (e.g., "CSB"). Defaults to the reference's own suffix, then the default translation. */
	translation?: string;
	/** Link text used for every reference in the call. Omit to use the user's `links.textFormat`. */
	displayText?: string;
}

export interface ScriptureLinkResult {
	/** The reference as supplied by the caller */
	reference: string;
	/** The wikilink, or null when the reference could not be resolved or no chapter notes exist */
	link: string | null;
	/** Why the link could not be built, when applicable */
	error?: string;
}

/** The user's Scripture preferences as exposed through the API (contract version 2). */
export interface ScripturePreferences {
	defaultTranslation: string;
	translationDisplay: TranslationDisplay;
	readingVerseNumbers: VerseNumberDisplay;
	links: {
		textFormat: ReferenceFormat;
		pathFormat: LinkPathFormat;
		/** The effective value: always 'default' unless two or more translations have chapter notes */
		targetTranslation: LinkTargetTranslation;
		destination: ReferenceDestination;
	};
	inserts: {
		format: InsertFormat;
		calloutTitleFormat: ReferenceFormat;
		verseNumbers: InsertVerseNumbers;
		calloutFolding: CalloutFolding;
		calloutVerseLinks: boolean;
	};
	lists: {
		referenceFormat: ReferenceFormat;
		referenceDestination: ReferenceDestination;
	};
}

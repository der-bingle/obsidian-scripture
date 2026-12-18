import { DEFAULT_SETTINGS, SETTINGS_VERSION } from './types';
import type {
	BibleTranslation,
	CalloutFolding,
	InsertFormat,
	InsertVerseNumbers,
	LinkPathFormat,
	ReferenceDestination,
	ReferenceFormat,
	ScriptureSettings,
	TranslationDisplay,
	VerseNumberDisplay,
} from './types';

export interface SettingsMigrationResult {
	settings: ScriptureSettings;
	didMigrate: boolean;
	/** The old data.json `lastSidebarState` value, untouched, when present. Callers move it to local storage. */
	legacySidebarState?: unknown;
}

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const REFERENCE_FORMATS: readonly ReferenceFormat[] = ['full-name', 'standard-abbrev', 'english-abbrev', 'chapter-verse'];
const REFERENCE_FORMATS_NO_CHAPTER_VERSE: readonly ReferenceFormat[] = ['full-name', 'standard-abbrev', 'english-abbrev'];

// Takes an allowed list and a fallback, returns a validator that keeps allowed values only
const oneOf = <T extends string>(allowed: readonly T[], fallback: T) =>
	(value: unknown): T => allowed.find(option => option === value) ?? fallback;

const asBoolean = (value: unknown, fallback: boolean): boolean =>
	typeof value === 'boolean' ? value : fallback;

const referenceFormat = oneOf(REFERENCE_FORMATS, DEFAULT_SETTINGS.calloutTitleFormat);

// Takes one stored translation, returns a clean one or null when name or filePath is missing
const sanitizeTranslation = (value: unknown, normalizePath: (path: string) => string): BibleTranslation | null => {
	if (!isRecord(value)) return null;
	const { name, fullName, filePath, availableAsNotes, notesDirectory } = value;
	if (typeof name !== 'string' || name === '' || typeof filePath !== 'string' || filePath === '') return null;
	const translation: BibleTranslation = {
		name,
		fullName: typeof fullName === 'string' && fullName !== '' ? fullName : name,
		filePath: normalizePath(filePath),
	};
	if (typeof availableAsNotes === 'boolean') translation.availableAsNotes = availableAsNotes;
	if (typeof notesDirectory === 'string' && notesDirectory !== '') translation.notesDirectory = normalizePath(notesDirectory);
	return translation;
};

// Takes a stored translation list, returns the sanitized entries
const sanitizeTranslations = (value: unknown, normalizePath: (path: string) => string): BibleTranslation[] =>
	Array.isArray(value)
		? value.flatMap(entry => sanitizeTranslation(entry, normalizePath) ?? [])
		: [];

// Takes v1 data, returns it re-keyed with v2 names and values
const upgradeV1 = (old: Raw): Raw => {
	const readingVerseNumbers: VerseNumberDisplay = old.verseNumbersVisible === false
		? 'none'
		: old.verseNumberDisplayMode === 'all' ? 'all' : 'first';
	const insertVerseNumbers: InsertVerseNumbers = old.includeVerseNumbersOnInsert === true
		? (old.verseNumbers === 'exclude-first' ? 'all-but-first' : 'all')
		: 'none';
	const insertFormat: InsertFormat = old.insertScriptureFormat === 'plain-text' ? 'plain-text' : 'callout';
	const linkDestination: ReferenceDestination = old.openScriptureLinksInSidebar === true ? 'sidebar' : 'note';
	return {
		translations: old.translations,
		defaultTranslation: old.defaultTranslation,
		translationDisplay: old.translationDisplay,
		sidebarDefaultTranslation: old.sidebarDefaultTranslation,
		readingVerseNumbers,
		insertFormat,
		calloutTitleFormat: old.calloutReferenceFormat,
		insertVerseNumbers,
		calloutFolding: old.calloutFolding,
		calloutVerseLinks: old.includeHiddenLinks === true,
		linkTextFormat: old.linkReferenceFormat,
		linkTargetTranslation: old.linkingStrategy === 'verse-translation' ? 'passage' : 'default',
		linkPathFormat: old.linkPathFormat,
		linkDestination,
		hoverPreviews: true,
		listReferenceFormat: old.scriptureListReferenceFormat,
		listReferenceDestination: old.scriptureListReferenceAction,
		listSourceFormatting: old.scriptureListReformatSource === true,
		listSourceReferenceFormat: old.scriptureListSourceReferenceFormat,
		listSourceOrder: old.scriptureListReorderSourceByBook === true ? 'book' : 'as-written',
	};
};

// Takes v2-keyed raw data, returns validated settings; anything invalid becomes its default
const readV2 = (raw: Raw, normalizePath: (path: string) => string): ScriptureSettings => {
	const d = DEFAULT_SETTINGS;
	const translations = sanitizeTranslations(raw.translations, normalizePath);
	const isConfigured = (name: unknown): name is string =>
		typeof name === 'string' && translations.some(translation => translation.name === name);
	const defaultTranslation = isConfigured(raw.defaultTranslation) ? raw.defaultTranslation : translations[0]?.name ?? '';
	const destination = oneOf<ReferenceDestination>(['note', 'sidebar'], 'note');

	return {
		settingsVersion: SETTINGS_VERSION,
		translations,
		defaultTranslation,
		translationDisplay: oneOf<TranslationDisplay>(['never', 'always', 'except-default'], d.translationDisplay)(raw.translationDisplay),
		sidebarDefaultTranslation: isConfigured(raw.sidebarDefaultTranslation) ? raw.sidebarDefaultTranslation : defaultTranslation,
		readingVerseNumbers: oneOf<VerseNumberDisplay>(['none', 'first', 'all'], d.readingVerseNumbers)(raw.readingVerseNumbers),
		insertFormat: oneOf<InsertFormat>(['callout', 'plain-text'], d.insertFormat)(raw.insertFormat),
		calloutTitleFormat: referenceFormat(raw.calloutTitleFormat),
		insertVerseNumbers: oneOf<InsertVerseNumbers>(['none', 'all', 'all-but-first'], d.insertVerseNumbers)(raw.insertVerseNumbers),
		calloutFolding: oneOf<CalloutFolding>(['not-foldable', 'foldable-expanded', 'foldable-collapsed'], d.calloutFolding)(raw.calloutFolding),
		calloutVerseLinks: asBoolean(raw.calloutVerseLinks, d.calloutVerseLinks),
		linkTextFormat: oneOf(REFERENCE_FORMATS, d.linkTextFormat)(raw.linkTextFormat),
		linkTargetTranslation: oneOf(['default', 'passage'] as const, d.linkTargetTranslation)(raw.linkTargetTranslation),
		linkPathFormat: oneOf<LinkPathFormat>(['configured-path', 'basename'], d.linkPathFormat)(raw.linkPathFormat),
		linkDestination: destination(raw.linkDestination),
		hoverPreviews: asBoolean(raw.hoverPreviews, d.hoverPreviews),
		listReferenceFormat: oneOf(REFERENCE_FORMATS, d.listReferenceFormat)(raw.listReferenceFormat),
		listReferenceDestination: destination(raw.listReferenceDestination),
		listSourceFormatting: asBoolean(raw.listSourceFormatting, d.listSourceFormatting),
		listSourceReferenceFormat: oneOf(REFERENCE_FORMATS_NO_CHAPTER_VERSE, d.listSourceReferenceFormat)(raw.listSourceReferenceFormat),
		listSourceOrder: oneOf(['as-written', 'book'] as const, d.listSourceOrder)(raw.listSourceOrder),
	};
};

// Takes whatever data.json held, returns clean v2 settings plus any old sidebar state to relocate
export const migrateStoredSettings = (
	storedData: unknown,
	normalizePath: (path: string) => string = path => path,
): SettingsMigrationResult => {
	if (!isRecord(storedData)) return { settings: structuredClone(DEFAULT_SETTINGS), didMigrate: false };

	const raw = storedData.settingsVersion === SETTINGS_VERSION ? storedData : upgradeV1(storedData);
	const settings = readV2(raw, normalizePath);
	const didMigrate = JSON.stringify(settings) !== JSON.stringify(storedData);
	const legacy = storedData.lastSidebarState;

	return legacy === undefined || legacy === null
		? { settings, didMigrate }
		: { settings, didMigrate, legacySidebarState: legacy };
};

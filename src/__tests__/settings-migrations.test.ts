import { describe, expect, it } from 'vitest';
import { migrateStoredSettings } from '../settings-migrations';
import { DEFAULT_SETTINGS } from '../types';

const lukeV1 = () => ({
	translations: [
		{ name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'Bible/csb.json', isValid: true, availableAsNotes: true, notesDirectory: 'Bible/CSB' },
		{ name: 'NET', fullName: 'New English Translation', filePath: 'Bible/net.json', isValid: true, availableAsNotes: false },
		{ name: 'NLT', fullName: 'New Living Translation', filePath: 'Bible/nlt.json', isValid: true, availableAsNotes: false },
		{ name: 'MSG', fullName: 'The Message', filePath: 'Bible/msg.json', isValid: true, availableAsNotes: false },
		{ name: 'ESV', fullName: 'English Standard Version', filePath: 'Bible/esv.json', isValid: true, availableAsNotes: false },
	],
	defaultTranslation: 'CSB',
	insertScriptureFormat: 'scripture-callout',
	verseNumbers: 'exclude',
	translationDisplay: 'except-default',
	calloutReferenceFormat: 'full-name',
	linkReferenceFormat: 'standard-abbrev',
	scriptureListReferenceFormat: 'full-name',
	scriptureListReferenceAction: 'note',
	scriptureListReformatSource: false,
	scriptureListSourceReferenceFormat: 'standard-abbrev',
	scriptureListReorderSourceByBook: false,
	linkingStrategy: 'default-translation',
	linkPathFormat: 'configured-path',
	includeHiddenLinks: false,
	includeVerseNumbersOnInsert: false,
	calloutFolding: 'not-foldable',
	verseNumbersVisible: true,
	verseNumberDisplayMode: 'first',
	sidebarDefaultTranslation: 'CSB',
	openScriptureLinksInSidebar: true,
	bibleNoteTabTitleMode: 'x',
	bibleVerseNumberDisplay: 'y',
	lastSidebarState: { translation: 'CSB', bookId: 'JHN', chapter: 3 },
});

const withTranslation = { translations: [{ name: 'CSB', fullName: 'CSB', filePath: 'a.json' }], defaultTranslation: 'CSB' };
const migrate = (data: Record<string, unknown>) => migrateStoredSettings(data).settings;

describe('settings migration to v2', () => {
	it('migrates the real v1 shape', () => {
		const result = migrateStoredSettings(lukeV1());
		expect(result.didMigrate).toBe(true);
		expect(result.legacySidebarState).toEqual({ translation: 'CSB', bookId: 'JHN', chapter: 3 });
		expect(result.settings).toEqual({
			settingsVersion: 2,
			translations: [
				{ name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'Bible/csb.json', availableAsNotes: true, notesDirectory: 'Bible/CSB' },
				{ name: 'NET', fullName: 'New English Translation', filePath: 'Bible/net.json', availableAsNotes: false },
				{ name: 'NLT', fullName: 'New Living Translation', filePath: 'Bible/nlt.json', availableAsNotes: false },
				{ name: 'MSG', fullName: 'The Message', filePath: 'Bible/msg.json', availableAsNotes: false },
				{ name: 'ESV', fullName: 'English Standard Version', filePath: 'Bible/esv.json', availableAsNotes: false },
			],
			defaultTranslation: 'CSB',
			translationDisplay: 'except-default',
			sidebarDefaultTranslation: 'CSB',
			readingVerseNumbers: 'first',
			insertFormat: 'callout',
			calloutTitleFormat: 'full-name',
			insertVerseNumbers: 'none',
			calloutFolding: 'not-foldable',
			calloutVerseLinks: false,
			linkTextFormat: 'standard-abbrev',
			linkTargetTranslation: 'default',
			linkPathFormat: 'configured-path',
			linkDestination: 'sidebar',
			hoverPreviews: true,
			listReferenceFormat: 'full-name',
			listReferenceDestination: 'note',
			listSourceFormatting: false,
			listSourceReferenceFormat: 'standard-abbrev',
			listSourceOrder: 'as-written',
		});
	});

	describe('enum mappings', () => {
		it.each([
			[{ verseNumbersVisible: false, verseNumberDisplayMode: 'all' }, 'none'],
			[{ verseNumbersVisible: true, verseNumberDisplayMode: 'all' }, 'all'],
			[{ verseNumbersVisible: true, verseNumberDisplayMode: 'first' }, 'first'],
			[{}, 'first'],
		])('readingVerseNumbers from %j', (input, expected) => {
			expect(migrate(input).readingVerseNumbers).toBe(expected);
		});

		it.each([
			[{ includeVerseNumbersOnInsert: true, verseNumbers: 'exclude-first' }, 'all-but-first'],
			[{ includeVerseNumbersOnInsert: true, verseNumbers: 'exclude' }, 'all'],
			[{ includeVerseNumbersOnInsert: true }, 'all'],
			[{ includeVerseNumbersOnInsert: false, verseNumbers: 'exclude-first' }, 'none'],
			[{}, 'none'],
		])('insertVerseNumbers from %j', (input, expected) => {
			expect(migrate(input).insertVerseNumbers).toBe(expected);
		});

		it('maps the remaining v1 keys', () => {
			const settings = migrate({
				...withTranslation,
				insertScriptureFormat: 'plain-text',
				calloutReferenceFormat: 'english-abbrev',
				calloutFolding: 'foldable-collapsed',
				includeHiddenLinks: true,
				linkReferenceFormat: 'chapter-verse',
				linkingStrategy: 'verse-translation',
				linkPathFormat: 'basename',
				openScriptureLinksInSidebar: false,
				translationDisplay: 'always',
				scriptureListReferenceFormat: 'english-abbrev',
				scriptureListReferenceAction: 'sidebar',
				scriptureListReformatSource: true,
				scriptureListSourceReferenceFormat: 'full-name',
				scriptureListReorderSourceByBook: true,
			});
			expect(settings).toMatchObject({
				insertFormat: 'plain-text',
				calloutTitleFormat: 'english-abbrev',
				calloutFolding: 'foldable-collapsed',
				calloutVerseLinks: true,
				linkTextFormat: 'chapter-verse',
				linkTargetTranslation: 'passage',
				linkPathFormat: 'basename',
				linkDestination: 'note',
				hoverPreviews: true,
				translationDisplay: 'always',
				listReferenceFormat: 'english-abbrev',
				listReferenceDestination: 'sidebar',
				listSourceFormatting: true,
				listSourceReferenceFormat: 'full-name',
				listSourceOrder: 'book',
			});
		});

		it('maps unknown insertScriptureFormat to callout', () => {
			expect(migrate({ insertScriptureFormat: 'whatever' }).insertFormat).toBe('callout');
		});

		it('rejects chapter-verse for the source reference format', () => {
			expect(migrate({ scriptureListSourceReferenceFormat: 'chapter-verse' }).listSourceReferenceFormat).toBe('standard-abbrev');
		});
	});

	describe('invalid input', () => {
		it('falls back to defaults for invalid values', () => {
			const { settings } = migrateStoredSettings({
				settingsVersion: 2,
				translationDisplay: 'bogus',
				readingVerseNumbers: 7,
				calloutVerseLinks: 'yes',
				hoverPreviews: null,
				linkDestination: 'elsewhere',
				listSourceOrder: [],
			});
			expect(settings).toEqual(DEFAULT_SETTINGS);
		});

		it.each([null, undefined, 'text', 42, [], [1]])('returns defaults for %j', input => {
			const result = migrateStoredSettings(input);
			expect(result.settings).toEqual(DEFAULT_SETTINGS);
			expect(result.didMigrate).toBe(false);
			expect(result.legacySidebarState).toBeUndefined();
		});

		it('does not hand back the shared defaults object', () => {
			const result = migrateStoredSettings(null);
			expect(result.settings).not.toBe(DEFAULT_SETTINGS);
			expect(result.settings.translations).not.toBe(DEFAULT_SETTINGS.translations);
		});

		it('drops unknown keys', () => {
			const { settings } = migrateStoredSettings({ settingsVersion: 2, referenceFormat: 'full-name', bibleDataPath: 'x', defaultVersion: 'CSB', extra: 1 });
			expect(settings).toEqual(DEFAULT_SETTINGS);
		});

		it('omits legacySidebarState when null', () => {
			expect('legacySidebarState' in migrateStoredSettings({ lastSidebarState: null })).toBe(false);
		});
	});

	describe('default translation repair', () => {
		const translations = [
			{ name: 'CSB', fullName: 'CSB', filePath: 'a.json' },
			{ name: 'ESV', fullName: 'ESV', filePath: 'b.json' },
		];

		it('repairs a default naming a missing translation to the first one', () => {
			const settings = migrate({ translations, defaultTranslation: 'NIV', sidebarDefaultTranslation: 'ESV' });
			expect(settings.defaultTranslation).toBe('CSB');
			expect(settings.sidebarDefaultTranslation).toBe('ESV');
		});

		it('repairs the sidebar default to the resolved default', () => {
			const settings = migrate({ translations, defaultTranslation: 'ESV', sidebarDefaultTranslation: 'NIV' });
			expect(settings.defaultTranslation).toBe('ESV');
			expect(settings.sidebarDefaultTranslation).toBe('ESV');
		});

		it('uses empty strings with no translations', () => {
			const settings = migrate({ defaultTranslation: 'CSB', sidebarDefaultTranslation: 'CSB' });
			expect(settings.defaultTranslation).toBe('');
			expect(settings.sidebarDefaultTranslation).toBe('');
		});
	});

	describe('translation sanitizing', () => {
		it('drops isValid and errorMessage, invalid entries, and normalizes paths', () => {
			const { settings } = migrateStoredSettings({
				translations: [
					{ name: 'CSB', filePath: '/Bible//csb.json', isValid: false, errorMessage: 'bad', availableAsNotes: true, notesDirectory: '/Notes//CSB' },
					{ name: 'NET', fullName: 'NET', filePath: 'net.json', notesDirectory: '' },
					{ fullName: 'No name', filePath: 'x.json' },
					{ name: 'NoPath', fullName: 'NoPath' },
					{ name: 5, filePath: 'y.json' },
					'junk',
					null,
				],
			}, path => path.replace(/^\/+/, '').replace(/\/{2,}/g, '/'));
			expect(settings.translations).toEqual([
				{ name: 'CSB', fullName: 'CSB', filePath: 'Bible/csb.json', availableAsNotes: true, notesDirectory: 'Notes/CSB' },
				{ name: 'NET', fullName: 'NET', filePath: 'net.json' },
			]);
		});
	});

	describe('purity', () => {
		it('is idempotent', () => {
			const first = migrateStoredSettings(lukeV1());
			const second = migrateStoredSettings(first.settings);
			expect(second.settings).toEqual(first.settings);
			expect(second.didMigrate).toBe(false);
			expect(second.legacySidebarState).toBeUndefined();
		});

		it('reports no migration for clean defaults', () => {
			expect(migrateStoredSettings(DEFAULT_SETTINGS).didMigrate).toBe(false);
		});

		it('does not mutate the input', () => {
			const input = lukeV1();
			const snapshot = structuredClone(input);
			migrateStoredSettings(input, path => path.toUpperCase());
			expect(input).toEqual(snapshot);
		});
	});
});

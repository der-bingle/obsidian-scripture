import { describe, expect, it, vi } from 'vitest';
import type { App } from 'obsidian';
import { CalloutFormatter } from '../callout-formatter';
import { BibleDataLoader } from '../bible-data-loader';
import { DEFAULT_SETTINGS, type BibleTranslation } from '../types';
import { createScriptureAPI } from '../scripture-api';

vi.mock('obsidian', () => ({
	normalizePath: (path: string) => path.replace(/\/+$/, ''),
	Notice: vi.fn(),
}));

const csb = { name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'csb.json', availableAsNotes: true, notesDirectory: 'Bible/CSB/' };
const net: BibleTranslation = { name: 'NET', fullName: 'New English Translation', filePath: 'net.json' };

const setup = () => {
	let settings = { ...DEFAULT_SETTINGS, translations: [csb, net], defaultTranslation: 'NET' };
	const openLinkText = vi.fn();
	const app = {
		workspace: { openLinkText, getActiveFile: () => ({ path: 'Draft.md' }) },
		vault: {
			getMarkdownFiles: () => [
				{ path: 'Bible/CSB2/Psalm 1.md', basename: 'Psalm 1' },
				{ path: 'Bible/CSB/OT/Psalm 1.md', basename: 'Psalm 1' },
			],
			getFileByPath: (path: string) => ({ path }),
			cachedRead: ({ path }: { path: string }) => JSON.stringify({
				translation: path,
				books: [{
					id: 'PSA', title: 'Psalms', bookNumber: 19, testament: 'OLD', abbreviations: ['Ps'],
					chapters: [{
						id: 'PSA.1', book: 'Psalms', chapter: 1, verseCount: 1, wordCount: 1,
						verses: [{ id: 'PSA.1.1', book: 'Psalms', chapter: 1, verse: 1, content: [path] }],
					}],
				}],
			}),
		},
	} as unknown as App;
	const calloutFormatter = new CalloutFormatter(settings);
	const dataLoader = new BibleDataLoader(app);
	const api = createScriptureAPI(app, dataLoader, calloutFormatter, () => settings);
	const changeDefault = () => {
		settings = { ...settings, defaultTranslation: 'CSB' };
		calloutFormatter.updateSettings(settings);
	};
	const replaceNet = () => {
		settings = { ...settings, translations: [csb, { ...net, filePath: 'replacement.json' }] };
		dataLoader.clearCache();
	};
	const update = (patch: Partial<typeof settings>) => {
		settings = { ...settings, ...patch };
		calloutFormatter.updateSettings(settings);
	};
	return { api, openLinkText, changeDefault, replaceNet, update };
};

describe('Scripture API', () => {
	it('does not let a pending callout repopulate the cache after a translation change', async () => {
		const { api, replaceNet } = setup();
		const pending = api.getScriptureCallout('Psalm 1:1');
		replaceNet();
		expect(await pending).toContain('net.json');
		expect(await api.getScriptureCallout('Psalm 1:1')).toContain('replacement.json');
	});

	it('resolves from note-enabled translations and opens the first verse in a new leaf only on request', async () => {
		const { api, openLinkText } = setup();
		const input = 'Psalm 1:1-3 (NET)';
		expect(await api.resolveScriptureNote(input)).toEqual({
			reference: 'Psalm 1:1-3', translation: 'CSB', path: 'Bible/CSB/OT/Psalm 1.md', anchor: '1',
		});
		expect(await api.openScriptureNote('Psalm 2', { silent: true })).toBe(false);
		expect(openLinkText).not.toHaveBeenCalled();
		expect(await api.openScriptureNote(input, { openInNewLeaf: true })).toBe(true);
		expect(openLinkText).toHaveBeenCalledWith('Bible/CSB/OT/Psalm 1.md#1', 'Draft.md', true, { active: true });
	});

	it('uses live defaults, returns copies for individual translations and keeps detached methods callable', () => {
		const { api, changeDefault } = setup();
		// eslint-disable-next-line @typescript-eslint/unbound-method -- Consumers can destructure the public API.
		const { getPrimaryTranslation, getAvailableTranslations, formatVerseReference, parseScriptureReference } = api;
		expect(getPrimaryTranslation()).toEqual(net);
		expect(getPrimaryTranslation()).not.toBe(net);
		changeDefault();
		expect(getPrimaryTranslation()).toEqual(csb);
		expect(getAvailableTranslations()).toEqual([csb, net]);
		expect(formatVerseReference(' Psalms ', 1, 1)).toBe('[[Bible/CSB/Psalm 1#1]]');
		expect(parseScriptureReference('Psalm 1, NET')).toEqual({ reference: 'Psalm 1', translation: 'NET' });
		expect(parseScriptureReference('Psalm 1 XYZ')).toEqual({ reference: 'Psalm 1 XYZ', translation: null });
	});

	it('preserves callout precedence and reports errors in input order', async () => {
		const { api } = setup();
		expect(await api.getScriptureCallout('Psalm 1:1 CSB', { translation: 'NET' })).toContain('net.json');
		expect(await api.getScriptureCallout('Psalm 1:1', { translation: 'XYZ' })).toBeNull();
		const results = await api.getScriptureCallouts(['', 'Psalm 1:2', 'Psalm 1:1 CSB']);
		expect(results.slice(0, 2)).toEqual([
			{ reference: '', callout: null, error: 'No scripture reference detected' },
			{ reference: 'Psalm 1:2', callout: null, error: 'No verses found for: Psalm 1:2' },
		]);
		expect(results[2]?.reference).toBe('Psalm 1:1 CSB');
		expect(results[2]?.callout).toContain('csb.json');
	});

	it('returns frozen copies so callers cannot change settings', () => {
		const { api } = setup();
		const [first] = api.getAvailableTranslations();
		const primary = api.getPrimaryTranslation()!;
		expect(Object.isFrozen(first)).toBe(true);
		expect(Object.isFrozen(primary)).toBe(true);
		expect(Object.isFrozen(api.getTranslationSettings('CSB'))).toBe(true);
		expect(() => { (primary as { name: string }).name = 'X'; }).toThrow(TypeError);
		expect(api.getPrimaryTranslation()?.name).toBe('NET');
	});

	describe('verse numbers', () => {
		const multiVerse = (insertVerseNumbers: 'none' | 'all' | 'all-but-first') => {
			const settings = { ...DEFAULT_SETTINGS, translations: [net], defaultTranslation: 'NET', insertVerseNumbers };
			const app = {
				vault: {
					getFileByPath: (path: string) => ({ path }),
					cachedRead: () => JSON.stringify({
						translation: 'NET',
						books: [{
							id: 'PSA', title: 'Psalms', bookNumber: 19, testament: 'OLD', abbreviations: ['Ps'],
							chapters: [{
								id: 'PSA.1', book: 'Psalms', chapter: 1, verseCount: 2, wordCount: 2,
								verses: [1, 2].map(verse => ({ id: `PSA.1.${verse}`, book: 'Psalms', chapter: 1, verse, content: [`V${verse}`] })),
							}],
						}],
					}),
				},
			} as unknown as App;
			return createScriptureAPI(app, new BibleDataLoader(app), new CalloutFormatter(settings), () => settings);
		};

		it('follows insertVerseNumbers when no override is given', async () => {
			expect(await multiVerse('none').getScriptureCallout('Psalm 1:1-2')).not.toContain('<sup>');
			const all = await multiVerse('all').getScriptureCallout('Psalm 1:1-2');
			expect(all).toContain('<sup>1</sup>V1');
			expect(all).toContain('<sup>2</sup>V2');
			const rest = await multiVerse('all-but-first').getScriptureCallout('Psalm 1:1-2');
			expect(rest).not.toContain('<sup>1</sup>');
			expect(rest).toContain('<sup>2</sup>');
		});

		it('lets includeVerseNumbers override the setting', async () => {
			expect(await multiVerse('none').getScriptureCallout('Psalm 1:1-2', { includeVerseNumbers: true })).toContain('<sup>1</sup>V1');
			expect(await multiVerse('all').getScriptureCallout('Psalm 1:1-2', { includeVerseNumbers: false })).not.toContain('<sup>');
		});
	});

	it('exposes the contract version', () => {
		expect(setup().api.version).toBe(2);
	});

	describe('getPreferences', () => {
		it('maps every field from settings and reflects changes', () => {
			const { api, update } = setup();
			update({
				defaultTranslation: 'CSB', translationDisplay: 'always', readingVerseNumbers: 'all',
				linkTextFormat: 'full-name', linkPathFormat: 'basename', linkDestination: 'sidebar',
				insertFormat: 'plain-text', calloutTitleFormat: 'chapter-verse', insertVerseNumbers: 'all-but-first',
				calloutFolding: 'foldable-collapsed', calloutVerseLinks: true,
				listReferenceFormat: 'english-abbrev', listReferenceDestination: 'sidebar',
			});
			expect(api.getPreferences()).toEqual({
				defaultTranslation: 'CSB',
				translationDisplay: 'always',
				readingVerseNumbers: 'all',
				links: { textFormat: 'full-name', pathFormat: 'basename', targetTranslation: 'default', destination: 'sidebar' },
				inserts: {
					format: 'plain-text', calloutTitleFormat: 'chapter-verse', verseNumbers: 'all-but-first',
					calloutFolding: 'foldable-collapsed', calloutVerseLinks: true,
				},
				lists: { referenceFormat: 'english-abbrev', referenceDestination: 'sidebar' },
			});
			update({ listReferenceFormat: 'standard-abbrev' });
			expect(api.getPreferences().lists.referenceFormat).toBe('standard-abbrev');
		});

		it('returns a new deeply frozen object on each call', () => {
			const { api } = setup();
			const first = api.getPreferences();
			expect(api.getPreferences()).not.toBe(first);
			expect(Object.isFrozen(first)).toBe(true);
			expect(Object.isFrozen(first.links)).toBe(true);
			expect(Object.isFrozen(first.inserts)).toBe(true);
			expect(Object.isFrozen(first.lists)).toBe(true);
			expect(() => { (first as { defaultTranslation: string }).defaultTranslation = 'X'; }).toThrow(TypeError);
			expect(() => { (first.links as { pathFormat: string }).pathFormat = 'x'; }).toThrow(TypeError);
			expect(api.getPreferences().defaultTranslation).toBe('NET');
		});

		it('reports the effective link target translation', () => {
			const { api, update } = setup();
			update({ linkTargetTranslation: 'passage' });
			expect(api.getPreferences().links.targetTranslation).toBe('default');
			update({ translations: [csb, { ...net, availableAsNotes: true, notesDirectory: 'Bible/NET/' }] });
			expect(api.getPreferences().links.targetTranslation).toBe('passage');
		});
	});

	describe('formatLinks', () => {
		const linkOf = async (api: ReturnType<typeof setup>['api'], reference: string, options?: { translation?: string; displayText?: string }) =>
			(await api.formatLinks([reference], options))[0];

		it('links a verse using the user link settings', async () => {
			const { api } = setup();
			expect(await linkOf(api, 'Psalm 1:1')).toEqual({ reference: 'Psalm 1:1', link: '[[Bible/CSB/Psalm 1#1|Psa 1:1]]' });
		});

		it('honors path format and link text format', async () => {
			const { api, update } = setup();
			update({ linkPathFormat: 'basename', linkTextFormat: 'full-name' });
			expect((await linkOf(api, 'Psalm 1:1'))?.link).toBe('[[Psalm 1#1|Psalms 1:1]]');
		});

		it('links a range to its first verse and a chapter without an anchor', async () => {
			const { api } = setup();
			expect((await linkOf(api, 'Psalm 1:1-1'))?.link).toMatch(/^\[\[Bible\/CSB\/Psalm 1#1\|/);
			const chapter = (await linkOf(api, 'Psalm 1'))?.link;
			expect(chapter).toMatch(/^\[\[Bible\/CSB\/Psalm 1\|/);
			expect(chapter).not.toContain('#');
		});

		it('resolves a translation suffix and options.translation', async () => {
			const { api, update } = setup();
			update({ translationDisplay: 'always' });
			expect((await linkOf(api, 'Psalm 1:1 CSB'))?.link).toContain('CSB');
			expect((await linkOf(api, 'Psalm 1:1 CSB', { translation: 'NET' }))?.link).toContain('NET');
			expect((await linkOf(api, 'Psalm 1:1', { translation: 'XYZ' }))?.error).toBe('Translation not configured: XYZ');
		});

		it('uses options.displayText for the link text', async () => {
			const { api } = setup();
			expect((await linkOf(api, 'Psalm 1:1', { displayText: 'this psalm' }))?.link).toBe('[[Bible/CSB/Psalm 1#1|this psalm]]');
		});

		it('reports unresolvable references without stopping the batch', async () => {
			const { api } = setup();
			const results = await api.formatLinks(['Psalm 1:9', 'Psalm 1:1', '']);
			expect(results[0]).toEqual({ reference: 'Psalm 1:9', link: null, error: 'No verses found for: Psalm 1:9' });
			expect(results[1]?.link).toContain('[[Bible/CSB/Psalm 1#1|');
			expect(results[2]).toEqual({ reference: '', link: null, error: 'No scripture reference detected' });
		});

		it('returns a null link with an error when no translation has chapter notes', async () => {
			const { api, update } = setup();
			update({ translations: [{ ...csb, availableAsNotes: false }, net] });
			const [result] = await api.formatLinks(['Psalm 1:1']);
			expect(result).toEqual({ reference: 'Psalm 1:1', link: null, error: 'No Scripture notes directory is configured for generated links' });
		});
	});
});

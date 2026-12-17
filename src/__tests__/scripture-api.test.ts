import { describe, expect, it, vi } from 'vitest';
import type { App } from 'obsidian';
import { CalloutFormatter } from '../callout-formatter';
import { BibleDataLoader } from '../bible-data-loader';
import { DEFAULT_SETTINGS } from '../types';
import { createScriptureAPI } from '../scripture-api';

vi.mock('obsidian', () => ({
	normalizePath: (path: string) => path.replace(/\/+$/, ''),
	Notice: vi.fn(),
}));

const csb = { name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'csb.json', availableAsNotes: true, notesDirectory: 'Bible/CSB/' };
const net = { name: 'NET', fullName: 'New English Translation', filePath: 'net.json' };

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
	return { api, openLinkText, changeDefault, replaceNet };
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
});

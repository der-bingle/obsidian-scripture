import { describe, expect, it } from 'vitest';
import { normalizeScriptureListSource, planScriptureListPaste } from '../scripture-list-normalization';
import { parseScriptureListInput, parseScriptureListPaste } from '../scripture-list-parser';
import { lookupScriptureList } from '../scripture-list-lookup';
import { DEFAULT_SETTINGS } from '../types';
import type { BibleBook, BibleTranslation, ScriptureSettings } from '../types';

const book = (id: string, title: string, bookNumber: number, testament: string, chapter: number, numbers: number[]): BibleBook => ({
	id, title, bookNumber, testament, abbreviations: [],
	chapters: [{
		id: `${id}.${chapter}`, book: title, chapter, verseCount: numbers.length, wordCount: numbers.length,
		verses: numbers.map(verse => ({ id: `${id}.${chapter}.${verse}`, book: title, chapter, verse, content: ['Text'] })),
	}],
});

const books = [
	book('GEN', 'Genesis', 1, 'Old Testament', 1, [1]),
	book('JHN', 'John', 43, 'New Testament', 3, [1, 16, 17, 19]),
];
const loader = {
	loadTranslation: async (translation: BibleTranslation) => ({ translation: translation.name, books }),
};
const settings = {
	...DEFAULT_SETTINGS,
	translations: ['CSB', 'NET'].map(name => ({ name, fullName: name, filePath: name + '.json' })),
	defaultTranslation: 'CSB',
	scriptureListReformatSource: true,
};

const normalize = async (source: string, overrides: Partial<ScriptureSettings> = {}) => {
	const options = { ...settings, ...overrides };
	const rows = await lookupScriptureList(parseScriptureListInput(source), options, loader);
	return normalizeScriptureListSource(source, rows, options);
};

describe('scripture list source normalization', () => {
	it('keeps the line opened by Add scripture when source reordering is enabled', async () => {
		expect(await normalize('John 3:16\n', { scriptureListReorderSourceByBook: true })).toBe('Jhn 3:16\n');
	});

	it('preserves explicit translations independently of the rendered suffix preference', async () => {
		const source = 'John 3:16\nJohn 3:16, csb\nJohn 3:16 NET';
		const options = { ...settings, translationDisplay: 'never' as const };
		const rows = await lookupScriptureList(parseScriptureListInput(source), options, loader);
		expect(rows.map(row => row.parsedReference)).toEqual(['John 3:16', 'John 3:16', 'John 3:16']);
		expect(rows.map(row => row.translation)).toEqual(['CSB', 'CSB', 'NET']);
		expect(normalizeScriptureListSource(source, rows, options)).toBe('Jhn 3:16\nJhn 3:16, CSB\nJhn 3:16, NET');
	});

	it('keeps marker spacing when only formatting the source', async () => {
		expect(await normalize('-  John 3:1\n*\tJohn 3:16')).toBe('-  Jhn 3:1\n*\tJhn 3:16');
	});

	it.each(['15–17', '17–19', '16–18'])('keeps the requested endpoints when John 3:%s has missing verses', async range => {
		const source = `* John 3:${range} NET`;
		const stored = await normalize(source);
		expect(stored).toBe(`* Jhn 3:${range}, NET`);
		expect(await normalize(stored)).toBe(stored);
	});

	it('keeps the parsed book when a translation title is ambiguous or unrecognized', async () => {
		const data = { translation: 'CSB', books: [
			...books,
			book('SNG', 'Song of Solomon', 22, 'Old', 2, [1, 2]),
			book('1JN', 'The First Letter of John', 62, 'New', 3, [16]),
		] };
		const options = { ...settings, scriptureListSourceReferenceFormat: 'chapter-verse' as const };
		const lookup = (text: string) => lookupScriptureList(parseScriptureListInput(text), options, { loadTranslation: async () => data });
		const source = 'Sng 2:1-2\n1Jn 3:16';
		const rows = await lookup(source);
		const stored = normalizeScriptureListSource(source, rows, options);
		expect(stored).toBe('Song of Songs 2:1–2\n1 John 3:16');
		expect((await lookup(stored)).map(row => row.bookId)).toEqual(['SNG', '1JN']);
		expect(planScriptureListPaste('', rows, options)).toMatchObject({ replacementSource: stored });
	});

	it('leaves an unfinished verse alone when reformatting is off', async () => {
		expect(await normalize('John 3:', {
			scriptureListReformatSource: false, scriptureListReorderSourceByBook: true,
		})).toBe('John 3:');
	});

	it('currently normalizes an unfinished verse to a chapter and can move it', async () => {
		const source = 'John 3:16\nJohn 3:';
		expect(await normalize(source)).toBe('Jhn 3:16\nJhn 3');
		expect(await normalize(source, { scriptureListReorderSourceByBook: true })).toBe('Jhn 3\nJhn 3:16');
	});

	it('retains book identity on write even when verse-only labels are configured', async () => {
		const options = {
			...settings,
			scriptureListSourceReferenceFormat: 'chapter-verse' as const,
			scriptureListReferenceFormat: 'chapter-verse' as const,
		};
		const stored = await normalize('John 3:16\n* Genesis 1:1 NET', options);
		expect(stored).toBe('John 3:16\n* Genesis 1:1, NET');
		const rows = await lookupScriptureList(parseScriptureListInput(stored), options, loader);
		expect(rows.map(row => row.bookId)).toEqual(['JHN', 'GEN']);
		expect(planScriptureListPaste('', rows, options)).toMatchObject({ replacementSource: stored });
	});

	const source = '* John 3:16 (net)\n  unrecognized  \n\n-   Genesis 1:1 CSB\nJohn 3:1\n\n';
	it.each([
		[false, false, source],
		[false, true, source],
		[true, false, '* Jhn 3:16, NET\n  unrecognized  \n\n-   Gen 1:1, CSB\nJhn 3:1\n\n'],
		[true, true, '-   Gen 1:1, CSB\n  unrecognized  \n\nJhn 3:1\n* Jhn 3:16, NET\n\n'],
	] as const)('respects reformat=%s and reorder=%s on successive passes', async (reformat, reorder, expected) => {
		const options = { scriptureListReformatSource: reformat, scriptureListReorderSourceByBook: reorder };
		const result = await normalize(source, options);
		expect(result).toBe(expected);
		expect(await normalize(result, options)).toBe(expected);
	});
});

describe('pasting into scripture list source', () => {
	it('appends the formatted group intact even when automatic reformatting is off', async () => {
		const options = { ...settings, scriptureListReformatSource: false };
		const input = parseScriptureListPaste('Read John 3:16, 17, 19 (net). Then Genesis 1:1.', options.translations);
		const rows = await lookupScriptureList(input, options, loader);
		expect(planScriptureListPaste('* Genesis 1:1 CSB\n', rows, options)).toEqual({
			lines: ['Jhn 3:16–17, NET', 'Jhn 3:19, NET'],
			replacementSource: '* Genesis 1:1 CSB\n\nJhn 3:16–17, NET\nJhn 3:19, NET',
		});
	});

	it('adds no leading blank to an empty list and keeps an implicit translation implicit', async () => {
		const input = parseScriptureListPaste('John 3:16', settings.translations);
		const rows = await lookupScriptureList(input, settings, loader);
		expect(planScriptureListPaste('', rows, settings)).toMatchObject({ replacementSource: 'Jhn 3:16' });
	});

	it('rejects the whole group if one lookup failed', async () => {
		const input = parseScriptureListPaste('John 3:16, 18', settings.translations);
		const rows = await lookupScriptureList(input, settings, loader);
		expect(planScriptureListPaste('Genesis 1:1', rows, settings)).toEqual({ error: 'Verses not found' });
	});
});

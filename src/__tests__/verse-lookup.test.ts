import { describe, expect, it, vi } from 'vitest';
import { parseScriptureListInput } from '../scripture-list-parser';
import { lookupScriptureList } from '../scripture-list-lookup';
import { normalizeScriptureListSource } from '../scripture-list-normalization';
import { DEFAULT_SETTINGS } from '../types';
import { parseAndLookupReference, resolveScriptureReference } from '../verse-lookup';
import type { BibleData, BibleTranslation } from '../types';
import type { BibleDataLoader } from '../bible-data-loader';

const translation: BibleTranslation = {
	name: 'CSB',
	fullName: 'Christian Standard Bible',
	filePath: 'Data/scripture/csb.json',
	availableAsNotes: true,
	notesDirectory: 'Bible',
};

const second = { id: 'LUK.14.2', book: 'Luke', chapter: 14, verse: 2, content: ['First line', 'Second line'], poetry: true };
const fourth = { id: 'LUK.14.4', book: 'Luke', chapter: 14, verse: 4, content: ['Next paragraph'], newParagraph: true };

const bibleData: BibleData = {
	translation: 'CSB',
	books: [
		{
			id: 'LUK',
			title: 'Luke',
			bookNumber: 42,
			testament: 'NEW',
			abbreviations: ['Lk'],
			chapters: [
				{ id: 'LUK.13', book: 'Luke', chapter: 13, verseCount: 0, wordCount: 0, verses: [] },
				{ id: 'LUK.14', book: 'Luke', chapter: 14, verseCount: 2, wordCount: 6, verses: [second, fourth] },
				{
					id: 'LUK.15',
					book: 'Luke',
					chapter: 15,
					verseCount: 3,
					wordCount: 0,
					verses: [
						{ id: 'LUK.15.1', book: 'Luke', chapter: 15, verse: 1, content: ['All the tax collectors were approaching.'], newParagraph: true },
						{ id: 'LUK.15.2', book: 'Luke', chapter: 15, verse: 2, content: ['And the Pharisees were complaining.'] },
						{ id: 'LUK.15.3', book: 'Luke', chapter: 15, verse: 3, content: ['So he told them this parable:'], newParagraph: true },
					],
				},
			],
		},
	],
};

const createLoader = (loadTranslation: BibleDataLoader['loadTranslation']) => ({ loadTranslation }) as BibleDataLoader;
const dataLoader = createLoader(async () => bibleData);

const net = { name: 'NET', fullName: 'New English Translation', filePath: 'Data/scripture/net.json' };

const lookupList = (source: string, loader = dataLoader) => {
	const settings = { ...DEFAULT_SETTINGS, translations: [translation, net], defaultTranslation: 'CSB' };
	return lookupScriptureList(parseScriptureListInput(source), settings, loader);
};

describe('general and list lookup', () => {
	it('groups and orders books by canonical metadata when their titles match', async () => {
		const luke = bibleData.books[0]!;
		const genesis = {
			id: 'GEN', title: luke.title, abbreviations: ['Gen'], bookNumber: 1, testament: 'Old Testament',
			chapters: [{
				id: 'GEN.14', book: luke.title, chapter: 14, verseCount: 1, wordCount: 1,
				verses: [{ id: 'GEN.14.4', book: luke.title, chapter: 14, verse: 4, content: ['Text'] }],
			}],
		};
		const loader = createLoader(async () => ({ ...bibleData, books: [genesis, luke] }));
		const source = 'Luke 14:2\nGenesis 14:4';
		const rows = await lookupList(source, loader);
		expect(rows).toMatchObject([
			{ bookId: 'LUK', testament: 'NEW', bookNumber: 42 },
			{ bookId: 'GEN', testament: 'OLD', bookNumber: 1 },
		]);
		expect(normalizeScriptureListSource(source, rows, {
			...DEFAULT_SETTINGS, scriptureListReformatSource: true, scriptureListReorderSourceByBook: true,
			scriptureListSourceReferenceFormat: 'full-name',
		})).toBe('Genesis 14:4\n\nLuke 14:2');
	});

	it.each([
		['Luke 14:2', [second], false],
		['Luke 14:1-4', [second, fourth], false],
		['Luke 14', [second, fourth], true],
	] as const)('preserves the available verses and their metadata for %s', async (input, expected, isChapterReference) => {
		const resolved = await resolveScriptureReference(dataLoader, translation, input);
		expect(resolved?.verses).toEqual(expected);

		const [row] = await lookupList(input);
		expect(row?.verses).toEqual(expected);
		expect(row).toMatchObject({ bookId: 'LUK', testament: 'NEW', bookNumber: 42, isChapterReference });
	});

	it.each(['Mark 1:1', 'Luke 16:1', 'Luke 13', 'Luke 14:3'])('distinguishes a missing passage from an invalid reference for %s', async input => {
		const resolved = await resolveScriptureReference(dataLoader, translation, input);
		expect(resolved?.verses).toEqual([]);
		expect(await lookupList(input)).toMatchObject([{ parsedReference: input, error: 'Verses not found' }]);
	});

	it('reports invalid input separately in a list', async () => {
		expect(await lookupList('not a reference')).toMatchObject([{ error: 'Invalid reference format' }]);
	});

	it('throws for an unavailable translation but keeps the explicit translation on the failed list row', async () => {
		const loader = createLoader(async t => t.name === 'NET' ? null : bibleData);
		await expect(resolveScriptureReference(loader, net, 'Luke 14:2')).rejects.toThrow('Failed to load translation: NET');

		expect(await lookupList('Luke 14:2\n* Luke 14:2 NET\nLuke 14:4', loader)).toMatchObject([
			{ originalInput: 'Luke 14:2', verses: [second] },
			{
				originalInput: '* Luke 14:2 NET', parsedReference: 'Luke 14:2', translation: 'NET',
				highlighted: true, highlightMarker: '* ', error: 'Verses not found'
			},
			{ originalInput: 'Luke 14:4', verses: [fourth] },
		]);
	});

	it('propagates a thrown error but labels the list error with the default translation', async ({ onTestFinished }) => {
		const failure = new Error('Unexpected load failure');
		const loader = createLoader(async () => { throw failure; });
		await expect(resolveScriptureReference(loader, net, 'Luke 14:2')).rejects.toBe(failure);

		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		onTestFinished(() => { log.mockRestore(); });
		expect(await lookupList('- Luke 14:2 NET', loader)).toMatchObject([{
			originalInput: '- Luke 14:2 NET', parsedReference: 'Luke 14:2 NET', translation: 'CSB',
			highlighted: true, highlightMarker: '- ', error: 'Error: Unexpected load failure'
		}]);
	});
});

describe('verse lookup', () => {
	it('resolves a single verse', async () => {
		const verses = await parseAndLookupReference(dataLoader, translation, 'Luke 15:2');
		expect(verses).toHaveLength(1);
		expect(verses[0]?.verse).toBe(2);
	});

	it.each([
		['full book name', 'Luke 15:2'],
		['book abbreviation', 'Lk 15:2'],
		['punctuation variant', 'Lk 15.2'],
		['embedded reference', 'Read Luke 15:2 before the meeting'],
	])('detects a reference using a %s', async (_label, input) => {
		const resolved = await resolveScriptureReference(dataLoader, translation, input);
		expect(resolved?.ref.book).toBe('luk');
		expect(resolved?.ref.start_chapter).toBe(15);
		expect(resolved?.ref.start_verse).toBe(2);
		expect(resolved?.verses.map(verse => verse.verse)).toEqual([2]);
	});

	it('resolves a verse range', async () => {
		const resolved = await resolveScriptureReference(dataLoader, translation, 'Luke 15:1-2');
		expect(resolved?.ref.type).toBe('range_verses');
		expect(resolved?.verses.map(verse => verse.verse)).toEqual([1, 2]);
	});

	it('resolves a whole chapter reference', async () => {
		const resolved = await resolveScriptureReference(dataLoader, translation, 'Luke 15');
		expect(resolved?.ref.type).toBe('chapter');
		expect(resolved?.verses.map(verse => verse.verse)).toEqual([1, 2, 3]);
	});

	it('populates the display book name, not the book code', async () => {
		const verses = await parseAndLookupReference(dataLoader, translation, 'Luke 15:1');
		expect(verses[0]?.book).toBe('Luke');
	});

	it('preserves paragraph metadata used for callout spacing', async () => {
		const verses = await parseAndLookupReference(dataLoader, translation, 'Luke 15:2-3');
		expect(verses[0]?.newParagraph).toBeFalsy();
		expect(verses[1]?.newParagraph).toBe(true);
	});

	it('returns an empty array when no reference is detected', async () => {
		expect(await parseAndLookupReference(dataLoader, translation, 'not a reference')).toEqual([]);
	});

	it('returns null resolution when no reference is detected', async () => {
		expect(await resolveScriptureReference(dataLoader, translation, 'not a reference')).toBeNull();
	});

	it('returns an empty array for a book that is missing from the data', async () => {
		expect(await parseAndLookupReference(dataLoader, translation, 'Mark 1:1')).toEqual([]);
	});

	it('returns an empty array for a chapter that is missing from the data', async () => {
		expect(await parseAndLookupReference(dataLoader, translation, 'Luke 16:1')).toEqual([]);
	});
});

it('returns a sparse range in numerical order without reordering the loaded chapter', async () => {
	const data = structuredClone(bibleData);
	const chapter = data.books[0]!.chapters[1]!;
	chapter.verses.reverse();
	const loader = createLoader(async () => data);
	expect(await parseAndLookupReference(loader, translation, 'Luke 14:1-4')).toEqual([second, fourth]);
	expect(chapter.verses).toEqual([fourth, second]);
});

it('includes the entire chapter when the translation stores its verses out of order', async () => {
	const data = structuredClone(bibleData);
	data.books[0]!.chapters[1]!.verses.reverse();
	const loader = createLoader(async () => data);
	expect(await parseAndLookupReference(loader, translation, 'Luke 14')).toEqual([second, fourth]);
	expect((await lookupList('Luke 14', loader))[0]?.verses).toEqual([second, fourth]);
});

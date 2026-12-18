import { describe, expect, it } from 'vitest';
import { book_names_english, detectReferences, PassageReference } from 'scripture-references';
import { formatPassageReferenceDisplay, formatReferenceDisplay, getBookDisplayName } from '../reference-format';
import type { BibleVerse } from '../types';

const verse = (chapter: number, number: number): BibleVerse => ({
	id: `JAS.${chapter}.${number}`,
	book: 'James',
	chapter,
	verse: number,
	content: [`Verse ${number}`],
});

describe('reference formatting', () => {
	it('formats verse ranges and translation suffixes', () => {
		expect(formatReferenceDisplay(
			[verse(1, 16), verse(1, 17), verse(1, 18)],
			'NLT',
			'CSB',
			'except-default',
			'full-name',
		)).toBe('James 1:16–18, NLT');
	});

	it('formats chapter-only references', () => {
		expect(formatReferenceDisplay(
			[verse(1, 1)],
			'CSB',
			'CSB',
			'except-default',
			'chapter-verse',
			{ isChapterReference: true },
		)).toBe('1');
	});

	it('uses standard title-case abbreviations', () => {
		expect(getBookDisplayName('James', 'standard-abbrev')).toBe('Jas');
	});

	it('keeps every dotted book abbreviation readable as the same book in list source', () => {
		for (const book of Object.keys(book_names_english)) {
			const passage = new PassageReference({ book, start_chapter: 1, start_verse: 1 });
			const text = formatPassageReferenceDisplay(passage, 'english-abbrev');
			expect(text).toMatch(/\. 1:1$/);
			expect(Array.from(detectReferences(text))[0]?.ref.book, text).toBe(book);
		}
	});
});

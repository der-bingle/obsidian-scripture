import { detectReferences } from 'scripture-references';
import type { PassageReference } from 'scripture-references';
import type { BibleBook, BibleData, BibleTranslation, BibleVerse } from './types';
import type { BibleDataLoader } from './bible-data-loader';

export interface ResolvedScriptureReference {
	ref: PassageReference;
	verses: BibleVerse[];
}

/**
 * Resolve a parsed passage reference into verse records.
 * Returns an empty array when the book, chapter, or verse range cannot be found.
 */
export async function lookupVerses(
	dataLoader: BibleDataLoader,
	translation: BibleTranslation,
	ref: PassageReference
): Promise<BibleVerse[]> {
	const bibleData = await dataLoader.loadTranslation(translation);
	if (!bibleData) {
		throw new Error(`Failed to load translation: ${translation.name}`);
	}

	return selectPassage(ref, bibleData).verses;
}

// Keep book metadata and verse text tied to the same ID, even with duplicate titles.
export const selectPassage = (ref: PassageReference, data: BibleData) => {
	const id = ref.book.toUpperCase();
	const book = data.books.find(candidate => candidate.id === id);
	return { book, verses: book ? selectVerses(ref, book) : [] };
};

const selectVerses = (ref: PassageReference, book: BibleBook): BibleVerse[] => {
	if (!Array.isArray(book.chapters)) return [];
	const chapter = book.chapters.find(candidate => candidate.chapter === ref.start_chapter);
	if (!Array.isArray(chapter?.verses)) return [];

	const start = ref.start_verse;
	const end = ref.end_verse || start;
	const wholeChapter = ref.type === 'chapter';
	if (!wholeChapter && !start) return [];

	// Scan only stored verses. Validation guarantees unique numbers, but not source order.
	return chapter.verses
		.filter(({ verse }) => wholeChapter || (verse >= start && verse <= end))
		.sort((a, b) => a.verse - b.verse)
		.map(({ id, book, chapter, verse, content, newParagraph, poetry }) =>
			({ id, book, chapter, verse, content, newParagraph, poetry }));
};

/**
 * Detect the first scripture reference in free text and resolve it into verse records.
 * Returns null when no reference can be detected. A detected but unavailable passage
 * returns its parsed reference with an empty verse array.
 */
export async function resolveScriptureReference(
	dataLoader: BibleDataLoader,
	translation: BibleTranslation,
	input: string
): Promise<ResolvedScriptureReference | null> {
	const firstMatch = Array.from(detectReferences(input))[0];
	if (!firstMatch) {
		return null;
	}

	return {
		ref: firstMatch.ref,
		verses: await lookupVerses(dataLoader, translation, firstMatch.ref),
	};
}

/**
 * Parse a free-text scripture reference and resolve it into verse records.
 * Returns an empty array when no reference can be detected in the input.
 */
export async function parseAndLookupReference(
	dataLoader: BibleDataLoader,
	translation: BibleTranslation,
	reference: string
): Promise<BibleVerse[]> {
	const resolved = await resolveScriptureReference(dataLoader, translation, reference);
	return resolved?.verses ?? [];
}

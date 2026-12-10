import { detectReferences } from 'scripture-references';
import type { BibleNoteChapterReference } from './bible-note-utils';

// Only trust a displayed range when it agrees with the actual link destination.
export const getScriptureHoverRange = (chapter: BibleNoteChapterReference, verse: number | null, label: string): { start: number; end: number } | null => {
	if (verse === null) return null;
	const reference = Array.from(detectReferences(label))[0]?.ref;
	if (reference?.book.toUpperCase() === chapter.bookId
		&& reference.start_chapter === chapter.chapter
		&& reference.end_chapter === chapter.chapter
		&& reference.start_verse === verse
		&& reference.end_verse >= verse) {
		return { start: verse, end: reference.end_verse };
	}
	return { start: verse, end: verse };
};

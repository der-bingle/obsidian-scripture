import { book_names_english } from 'scripture-references';
import { CalloutFormatter } from './callout-formatter';
import { formatReferenceDisplay } from './reference-format';
import type { BibleVerse, ScriptureSettings } from './types';

export const plainReference = (verses: BibleVerse[], isChapterReference = false): string =>
	formatReferenceDisplay(verses, '', '', 'never', 'full-name', { isChapterReference });

// List entries must resolve independently of the translation's display title.
export const sidebarListReference = (bookId: string, chapter: number, selection: BibleVerse[]): string | null => {
	const book = book_names_english[bookId.toLowerCase()];
	if (typeof book !== 'string') return null;
	const location = selection.length ? formatReferenceDisplay(selection, '', '', 'never', 'chapter-verse') : `${chapter}:`;
	return `${book} ${location}`;
};

export type CopyAction = 'text' | 'callout' | 'reference' | 'link';

export const formatSidebarCopy = (
	action: CopyAction,
	settings: ScriptureSettings,
	translation: string,
	chapter: BibleVerse[],
	selection: BibleVerse[],
): string => {
	const verses = selection.length ? selection : chapter;
	if (action === 'reference') return plainReference(verses, !selection.length);
	const formatter = new CalloutFormatter(settings);
	if (action === 'link') return formatter.formatScriptureLink({ isChapterReference: !selection.length }, verses, translation);
	const includeNumbers = verses.length > 1 && settings.includeVerseNumbersOnInsert;
	if (action === 'text') return formatter.formatPlainText(verses, includeNumbers);
	return formatter.formatCallout(plainReference(verses), verses, translation, includeNumbers);
};

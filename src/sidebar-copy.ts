import { book_names_english } from 'scripture-references';
import { CalloutFormatter } from './callout-formatter';
import { formatReferenceDisplay, getBookDisplayName } from './reference-format';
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

// A translation may use a long title such as "The First Letter of John".
export const shortReference = (bookId: string, chapter: BibleVerse[], selection: BibleVerse[]): string => {
	const verses = selection.length ? selection : chapter;
	const book = book_names_english[bookId.toLowerCase()] ?? verses[0]?.book;
	if (!book) return '';
	const location = formatReferenceDisplay(verses, '', '', 'never', 'chapter-verse', { isChapterReference: !selection.length });
	return `${getBookDisplayName(book, 'standard-abbrev')} ${location}`;
};

export const sidebarCopyNotice = (action: CopyAction, bookId: string, chapter: BibleVerse[], selection: BibleVerse[]) =>
	`Copied ${shortReference(bookId, chapter, selection)} ${action}`;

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
	if (action === 'text') return formatter.formatPlainText(verses, settings.insertVerseNumbers);
	return formatter.formatCallout(plainReference(verses), verses, translation, settings.insertVerseNumbers);
};

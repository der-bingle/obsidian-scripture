import type { BibleVerseData } from './types';

// Ignore empty endpoints, including a range ending at the start of the next verse.
const touchesText = (range: Range, verse: HTMLElement): boolean => {
	if (!range.intersectsNode(verse)) return false;
	const text = verse.ownerDocument.createRange();
	text.selectNodeContents(verse);
	const number = verse.querySelector('sup');
	if (number) text.setStartAfter(number);
	if (range.compareBoundaryPoints(Range.START_TO_START, text) > 0) {
		text.setStart(range.startContainer, range.startOffset);
	}
	if (range.compareBoundaryPoints(Range.END_TO_END, text) < 0) {
		text.setEnd(range.endContainer, range.endOffset);
	}
	return Boolean(text.toString().trim());
};

export const selectedVerses = (reader: HTMLElement, verses: BibleVerseData[]): BibleVerseData[] => {
	const selection = reader.ownerDocument.getSelection();
	if (!selection?.rangeCount || selection.isCollapsed) return [];
	const range = selection.getRangeAt(0);
	if (!reader.contains(range.commonAncestorContainer)) return [];
	const elements = reader.querySelectorAll<HTMLElement>('[data-scripture-verse]');
	return verses.filter((_, index) => {
		const element = elements[index];
		return element && touchesText(range, element);
	});
};

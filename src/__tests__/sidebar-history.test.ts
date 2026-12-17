import { expect, it } from 'vitest';
import { createSidebarHistory } from '../sidebar-history';

const john = { translation: 'CSB', bookId: 'JHN', chapter: 3, anchorVerse: 16, anchorOffset: -21 };

it('restores same-chapter jumps with the current translation and scroll offset in just this sidebar', () => {
	const history = createSidebarHistory();
	const other = createSidebarHistory();
	const next = { ...john, anchorVerse: 25, anchorOffset: 0 };
	history.record(john, next);
	const translated = { ...next, translation: 'NET', anchorOffset: -40 };
	expect(other.back(translated)).toBeNull();
	expect(history.back(translated)).toEqual(john);
	expect(history.forward(john)).toEqual(translated);
});

it('skips a repeat target and clears forward history on a different jump', () => {
	const history = createSidebarHistory();
	history.record(john, john);
	expect(history.canGoBack).toBe(false);
	const next = { ...john, chapter: 4 };
	history.record(john, next);
	history.back(next);
	expect(history.canGoForward).toBe(true);
	history.record(john, { ...john, bookId: 'ROM' });
	expect(history.forward(john)).toBeNull();
});

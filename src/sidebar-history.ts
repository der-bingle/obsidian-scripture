import type { ScriptureSidebarNavigationTarget } from './scripture-sidebar-state';

type Location = ScriptureSidebarNavigationTarget & { translation: string; anchorOffset: number };

// Only locations travel through history. Preferences and leaf identity stay with the view.
const snapshot = ({ bookId, chapter, anchorVerse, anchorOffset, translation }: Location): Location =>
	({ bookId, chapter, anchorVerse, anchorOffset, translation });

export const createSidebarHistory = () => {
	const past: Location[] = [];
	const future: Location[] = [];
	const move = (from: Location[], to: Location[], current: Location) => {
		const entry = from.pop();
		if (!entry) return null;
		to.push(snapshot(current));
		return entry;
	};

	return {
		get canGoBack() { return past.length > 0; },
		get canGoForward() { return future.length > 0; },
		record(current: Location, target: ScriptureSidebarNavigationTarget) {
			if (current.bookId === target.bookId && current.chapter === target.chapter
				&& current.anchorVerse === target.anchorVerse) return;
			future.length = 0;
			past.push(snapshot(current));
		},
		back: (current: Location) => move(past, future, current),
		forward: (current: Location) => move(future, past, current),
	};
};

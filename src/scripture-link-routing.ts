// Unsupported headings and block references must retain native navigation.
export const getScriptureLinkVerse = (subpath: string): number | null => {
	if (!subpath) return 1;
	if (!/^#[1-9]\d*$/.test(subpath)) return null;
	const verse = Number(subpath.slice(1));
	return Number.isSafeInteger(verse) ? verse : null;
};

export const isPlainScriptureClick = (event: Pick<MouseEvent, 'button' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>): boolean =>
	event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;

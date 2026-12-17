import { detectReferences } from 'scripture-references';
import type { PassageReference } from 'scripture-references';
import type { BibleTranslation } from './types';

export interface ParsedScriptureListEntry {
	originalInput: string;
	reference: string;
	highlighted: boolean;
	highlightMarker?: string;
}

export const parseScriptureListInput = (content: string): ParsedScriptureListEntry[] =>
	content
		.split('\n')
		.map(line => line.trim())
		.filter(line => line.length > 0)
		.map(line => {
			const highlightMarker = line.match(/^([-*]\s+)/)?.[1];
			return {
				originalInput: line,
				reference: highlightMarker ? line.slice(highlightMarker.length).trim() : line,
				highlighted: Boolean(highlightMarker),
				highlightMarker,
			};
		});

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const translationNames = (translations: BibleTranslation[]): string[] =>
	translations.map(t => t.name).filter(name => name.trim().length > 0).sort((a, b) => b.length - a.length);

export const parseScriptureListTranslation = (
	text: string,
	translations: BibleTranslation[]
): { reference: string; translation: string | null } => {
	const trimmedText = text.trim();
	const translationAlternates = translationNames(translations).map(escapeRegExp).join('|');

	if (!translationAlternates) {
		return { reference: trimmedText, translation: null };
	}

	const translationPattern = new RegExp(`(?:,\\s*|\\s+|\\s*\\()(${translationAlternates})\\)?$`, 'i');
	const matchedTranslation = trimmedText.match(translationPattern)?.[1];
	if (!matchedTranslation) return { reference: trimmedText, translation: null };

	const foundTranslation = translations.find(t =>
		t.name.toUpperCase() === matchedTranslation.toUpperCase()
	);

	if (!foundTranslation) {
		return { reference: trimmedText, translation: null };
	}

	return {
		reference: trimmedText.replace(translationPattern, '').trim(),
		translation: foundTranslation.name
	};
};

// A pasted suffix may be followed by punctuation or more prose.
const trailingTranslation = (text: string, translations: BibleTranslation[]): string | undefined => {
	const suffix = text.trimStart();
	return translationNames(translations).find(name => new RegExp(`^(?:,\\s*|\\(\\s*|\\s*)${escapeRegExp(name)}(?:\\s*\\))?(?=$|[\\s,.;:!?\\)])`, 'i').test(suffix));
};

const areSequentialVerses = (previous: PassageReference, current: PassageReference): boolean =>
	previous.book === current.book &&
	previous.start_chapter === current.start_chapter &&
	(previous.end_chapter || previous.start_chapter) === current.start_chapter &&
	(previous.end_verse || previous.start_verse) + 1 === current.start_verse;

// Take the first comma group only. Adjacent verses form one range, gaps start another row.
export const parseScriptureListPaste = (text: string, translations: BibleTranslation[]): ParsedScriptureListEntry[] => {
	const ranges: { start: PassageReference; end: PassageReference }[] = [];
	let groupEnd = 0;
	for (const match of detectReferences(text)) {
		const previous = ranges.at(-1);
		if (previous && !/^\s*,\s*$/.test(text.slice(groupEnd, match.index))) break;
		if (previous && areSequentialVerses(previous.end, match.ref)) {
			previous.end = match.ref;
		} else {
			ranges.push({ start: match.ref, end: match.ref });
		}
		groupEnd = match.index + match.text.length;
	}

	if (!ranges.length) return [];
	const suffix = trailingTranslation(text.slice(groupEnd), translations);
	return ranges.map(({ start, end }) => {
		const passage = start === end
			? String(start)
			: `${start.getBookName()} ${start.start_chapter}:${start.start_verse}-${end.end_verse || end.start_verse}`;
		const reference = suffix ? `${passage}, ${suffix}` : passage;
		return { originalInput: reference, reference, highlighted: false };
	});
};

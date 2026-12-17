import { formatPassageReferenceDisplay } from './reference-format';
import type { BibleVerse, ProcessedReference, ScriptureSettings } from './types';

export const compareReferencesByBookOrder = (a: ProcessedReference, b: ProcessedReference): number => {
	const bookA = a.bookNumber ?? Number.MAX_SAFE_INTEGER;
	const bookB = b.bookNumber ?? Number.MAX_SAFE_INTEGER;
	if (bookA !== bookB) return bookA - bookB;

	const firstA = a.verses?.[0];
	const firstB = b.verses?.[0];
	return (firstA?.chapter ?? 0) - (firstB?.chapter ?? 0) || (firstA?.verse ?? 0) - (firstB?.verse ?? 0);
};

const isValidListReference = (row: ProcessedReference | undefined): row is ProcessedReference & { verses: BibleVerse[] } =>
	Boolean(row && !row.error && row.verses?.length);

// Older settings allowed bookless source, which cannot be read back independently.
export const listSourceFormat = ({ scriptureListSourceReferenceFormat: format }: ScriptureSettings) =>
	format === 'chapter-verse' ? 'full-name' : format;

// Source retains explicit defaults and the author's highlight marker, independent of table labels.
const formatScriptureListReference = (row: ProcessedReference, settings: ScriptureSettings): string => {
	// Translation titles may be ambiguous and the available text may omit a range endpoint.
	if (!row.sourcePassage) return row.originalInput;
	const reference = formatPassageReferenceDisplay(row.sourcePassage, listSourceFormat(settings));
	const marker = row.highlightMarker ?? (row.highlighted ? '- ' : '');
	return marker + reference + (row.hasExplicitTranslation ? `, ${row.translation}` : '');
};

export const normalizeScriptureListSource = (
	source: string,
	rows: ProcessedReference[],
	settings: ScriptureSettings,
): string => {
	if (!settings.scriptureListReformatSource) return source;

	const ordered = settings.scriptureListReorderSourceByBook
		? rows.filter(isValidListReference).sort(compareReferencesByBookOrder)
		: null;
	const lines: string[] = [];
	let rowIndex = 0;
	let orderedIndex = 0;
	let previous: ProcessedReference | undefined;

	for (const line of source.split('\n')) {
		if (!line.trim()) {
			if (!ordered) lines.push(line);
			continue;
		}

		// Invalid lines keep their original text and never consume a sorted reference.
		const original = rows[rowIndex++];
		if (!isValidListReference(original)) {
			lines.push(line);
			continue;
		}

		const row = ordered?.[orderedIndex++] ?? original;
		if (ordered && previous?.testament && row.testament && previous.testament !== row.testament) {
			lines.push('');
		}
		lines.push(formatScriptureListReference(row, settings));
		previous = row;
	}

	// Keep the cursor on the blank line opened by Add, above the closing fence.
	const trailingNewlines = ordered ? source.match(/\n+$/)?.[0] ?? '' : '';
	return lines.join('\n') + trailingNewlines;
};

// Paste always uses the source format, even when automatic reformatting is disabled.
export const planScriptureListPaste = (
	source: string,
	rows: ProcessedReference[],
	settings: ScriptureSettings,
): { error: string } | { lines: string[]; replacementSource: string } => {
	if (!rows.length) return { error: 'No Scripture reference found in clipboard' };
	const invalid = rows.find(row => !isValidListReference(row));
	if (invalid) return { error: invalid.error || 'Unable to validate scripture reference' };

	const lines = rows.map(row => formatScriptureListReference(row, settings));
	const replacementSource = source ? [source, ...lines].join('\n') : lines.join('\n');
	return { lines, replacementSource };
};

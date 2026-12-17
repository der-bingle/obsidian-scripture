import { detectReferences } from 'scripture-references';
import type { BibleDataLoader } from './bible-data-loader';
import { formatReferenceDisplay } from './reference-format';
import { parseScriptureListTranslation } from './scripture-list-parser';
import type { ParsedScriptureListEntry } from './scripture-list-parser';
import type { ProcessedReference, ScriptureSettings } from './types';
import { selectPassage } from './verse-lookup';

type TranslationLoader = Pick<BibleDataLoader, 'loadTranslation'>;

const getTestament = (name: string) => {
	const testament = name.toLowerCase();
	if (testament.includes('old')) return 'OLD';
	if (testament.includes('new')) return 'NEW';
	return undefined;
};

// Return one row per nonblank input, including lookup errors, in source order.
export const lookupScriptureList = async (
	entries: ParsedScriptureListEntry[],
	settings: ScriptureSettings,
	loader: TranslationLoader,
): Promise<ProcessedReference[]> => {
	const { translations, defaultTranslation } = settings;
	const processed: ProcessedReference[] = [];

	for (const entry of entries) {
		const { originalInput, highlighted, highlightMarker } = entry;
		const input = { originalInput, highlighted, highlightMarker };
		try {
			const { reference, translation } = parseScriptureListTranslation(entry.reference, translations);
			const name = translation || defaultTranslation;
			const row = { ...input, parsedReference: reference, translation: name };
			const selected = translations.find(t => t.name === name);
			if (!selected) {
				processed.push({ ...row, error: `Translation "${name}" not found` });
				continue;
			}

			const passage = Array.from(detectReferences(reference))[0]?.ref;
			if (!passage) {
				processed.push({ ...row, error: 'Invalid reference format' });
				continue;
			}

			// Lists report an unavailable translation as a missing passage.
			const data = await loader.loadTranslation(selected);
			const result = data?.books ? selectPassage(passage, data) : null;
			if (!result?.book || !result.verses.length) {
				processed.push({ ...row, error: 'Verses not found' });
				continue;
			}

			const { book, verses } = result;
			const isChapterReference = passage.type === 'chapter';
			processed.push({
				...row,
				parsedReference: formatReferenceDisplay(
					verses, name, defaultTranslation, settings.translationDisplay,
					settings.scriptureListReferenceFormat, { isChapterReference },
				),
				hasExplicitTranslation: translation !== null,
				sourcePassage: passage,
				verses,
				testament: getTestament(book.testament),
				bookNumber: book.bookNumber,
				bookId: book.id,
				isChapterReference,
			});
		} catch (error) {
			console.error('Error processing reference:', originalInput, error);
			processed.push({
				...input,
				parsedReference: entry.reference,
				translation: defaultTranslation,
				error: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
			});
		}
	}

	return processed;
};

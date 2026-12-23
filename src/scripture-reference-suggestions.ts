import {
	PassageReference,
	books_ordered,
	detectBookCode,
	detectReferences,
	getChapterNumbers,
} from 'scripture-references';

export const SCRIPTURE_REFERENCE_SUGGESTION_LIMIT = 6;

export interface ScriptureReferenceSuggestion {
	reference: string;
	ref: PassageReference;
}

export const getScriptureReferenceSuggestions = (
	query: string,
	canonicalReference: string,
	limit = SCRIPTURE_REFERENCE_SUGGESTION_LIMIT,
): ScriptureReferenceSuggestion[] => {
	const trimmedQuery = query.trim();
	if (limit <= 0) return [];
	if (!trimmedQuery) return books_ordered.map(code => {
		const ref = new PassageReference(code);
		return { reference: ref.getBookName(), ref };
	});
	if (trimmedQuery === canonicalReference.trim()) return [];

	const detectedReference = Array.from(detectReferences(trimmedQuery))[0]?.ref;
	if (detectedReference) {
		return [{
			reference: detectedReference.toString(),
			ref: detectedReference,
		}];
	}

	const bookCode = detectBookCode(trimmedQuery);
	if (!bookCode) return [];

	// Choosing a book inserts a space, ready for either a tap or a chapter number.
	return getChapterNumbers(bookCode)
		.slice(0, query.endsWith(' ') ? undefined : limit)
		.map(chapter => {
			const ref = new PassageReference(bookCode, chapter);
			return {
				reference: ref.toString(),
				ref,
			};
		});
};

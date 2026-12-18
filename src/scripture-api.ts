import type { App } from 'obsidian';
import type { BibleDataLoader } from './bible-data-loader';
import type { CalloutFormatter } from './callout-formatter';
import type { ScriptureAPI, ScriptureCalloutOptions, ScriptureCalloutResult, ScriptureLinkOptions, ScriptureLinkResult, ScripturePreferences, ScriptureSettings } from './types';
import { getEffectiveLinkTargetTranslation, resolveScriptureLink } from './scripture-link';
import { createScriptureNotes } from './scripture-notes';
import { orderTranslations } from './translation-order';
import { parseAndLookupReference } from './verse-lookup';

const normalizeBookName = (book: string) => book && (book.trim() || book);

export const createScriptureAPI = (
	app: App,
	dataLoader: BibleDataLoader,
	calloutFormatter: CalloutFormatter,
	getSettings: () => ScriptureSettings,
): ScriptureAPI => {
	const getTranslationSettings: ScriptureAPI['getTranslationSettings'] = id => {
		if (!id) return null;
		const found = getSettings()?.translations?.find(t => t.name === id);
		return found ? Object.freeze({ ...found }) : null;
	};

	const getPrimaryTranslation = () => getTranslationSettings(getSettings()?.defaultTranslation);

	const parseScriptureReference: ScriptureAPI['parseScriptureReference'] = text => {
		if (!text || !text.trim()) return { reference: '', translation: null };
		// Accept configured uppercase suffixes such as ", NET", "(NET)" and " NET".
		for (const pattern of [/, ([A-Z]{2,5})$/, /\(([A-Z]{2,5})\)$/, / ([A-Z]{2,5})$/]) {
			const suffix = text.match(pattern)?.[1];
			if (!suffix) continue;
			const found = getSettings().translations.find(t => t.name.toUpperCase() === suffix);
			if (found) return { reference: text.replace(pattern, '').trim(), translation: found.name };
		}
		return { reference: text.trim(), translation: null };
	};

	const buildScriptureCallout = async (reference: string, options?: ScriptureCalloutOptions): Promise<ScriptureCalloutResult> => {
		try {
			const { reference: parsedReference, translation: detectedTranslation } = parseScriptureReference(reference);
			if (!parsedReference) {
				return { reference, callout: null, error: 'No scripture reference detected' };
			}

			const translationName = options?.translation || detectedTranslation || getSettings().defaultTranslation;
			const translation = getTranslationSettings(translationName);
			if (!translation) {
				return { reference, callout: null, error: `Translation not configured: ${translationName}` };
			}

			const verses = await parseAndLookupReference(dataLoader, translation, parsedReference);
			if (verses.length === 0) {
				return { reference, callout: null, error: `No verses found for: ${parsedReference}` };
			}

			// The boolean override maps onto the shared modes; undefined follows `insertVerseNumbers`.
			const verseNumbers = options?.includeVerseNumbers === undefined ? undefined : options.includeVerseNumbers ? 'all' : 'none';
			const callout = calloutFormatter.formatCallout(
				parsedReference,
				verses,
				translation.name,
				verseNumbers,
				options?.referenceFormat
			);

			return { reference, callout };
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			return { reference, callout: null, error: message };
		}
	};

	// Takes a reference, returns its wikilink or an error; never throws
	const buildScriptureLink = async (reference: string, options?: ScriptureLinkOptions): Promise<ScriptureLinkResult> => {
		try {
			const { reference: parsedReference, translation: detectedTranslation } = parseScriptureReference(reference);
			if (!parsedReference) {
				return { reference, link: null, error: 'No scripture reference detected' };
			}

			const translationName = options?.translation || detectedTranslation || getSettings().defaultTranslation;
			const translation = getTranslationSettings(translationName);
			if (!translation) {
				return { reference, link: null, error: `Translation not configured: ${translationName}` };
			}

			const verses = await parseAndLookupReference(dataLoader, translation, parsedReference);
			const first = verses[0];
			if (!first) {
				return { reference, link: null, error: `No verses found for: ${parsedReference}` };
			}

			const link = calloutFormatter.formatScriptureLink(parsedReference, verses, translation.name);
			// Without a target the formatter returns bare text, so it is not a link.
			const wikilink = /^\[\[([^|\]]*)\|/.exec(link);
			if (!wikilink) {
				const { warning } = resolveScriptureLink(getSettings(), translation.name, first.book, first.chapter);
				return { reference, link: null, error: warning ?? 'No link target could be resolved' };
			}
			const text = options?.displayText;
			return { reference, link: text === undefined ? link : `[[${wikilink[1]}|${text}]]` };
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			return { reference, link: null, error: message };
		}
	};

	// Returns a fresh deep-frozen copy; public names are mapped by hand, never spread from settings
	const getPreferences = (): ScripturePreferences => {
		const s = getSettings();
		return Object.freeze({
			defaultTranslation: s.defaultTranslation,
			translationDisplay: s.translationDisplay,
			readingVerseNumbers: s.readingVerseNumbers,
			links: Object.freeze({
				textFormat: s.linkTextFormat,
				pathFormat: s.linkPathFormat,
				targetTranslation: getEffectiveLinkTargetTranslation(s),
				destination: s.linkDestination,
			}),
			inserts: Object.freeze({
				format: s.insertFormat,
				calloutTitleFormat: s.calloutTitleFormat,
				verseNumbers: s.insertVerseNumbers,
				calloutFolding: s.calloutFolding,
				calloutVerseLinks: s.calloutVerseLinks,
			}),
			lists: Object.freeze({
				referenceFormat: s.listReferenceFormat,
				referenceDestination: s.listReferenceDestination,
			}),
		});
	};

	return {
		version: 2,
		getPreferences,
		formatLinks: async (references, options) => {
			const results: ScriptureLinkResult[] = [];
			for (const reference of references) {
				results.push(await buildScriptureLink(reference, options));
			}
			return results;
		},
		getPrimaryTranslation,
		getAvailableTranslations: () => {
			const settings = getSettings();
			return settings?.translations
				? orderTranslations(settings.translations, settings.defaultTranslation).map(t => Object.freeze({ ...t }))
				: [];
		},
		getTranslationSettings,
		formatVerseReference: (book, chapter, verse, translation) => {
			if (!book || !chapter) return '';
			const selected = translation ? getTranslationSettings(translation) : getPrimaryTranslation();
			if (!selected) return '';

			const title = normalizeBookName(book);
			const { target } = resolveScriptureLink(getSettings(), selected.name, title, chapter, verse);
			return target ? `[[${target}]]` : `${title} ${chapter}${verse ? `:${verse}` : ''}`;
		},
		parseScriptureReference,
		normalizeBookName,
		...createScriptureNotes(app, dataLoader, getSettings, parseScriptureReference),
		getScriptureCallout: async (reference, options) => (await buildScriptureCallout(reference, options)).callout,
		getScriptureCallouts: async (references, options) => {
			const results: ScriptureCalloutResult[] = [];
			for (const reference of references) {
				results.push(await buildScriptureCallout(reference, options));
			}
			return results;
		},
	};
};

import type { BibleTranslation, ScriptureSettings } from './types';

// Keep both defaults attached to the translation being edited. Removing one falls back to the primary.
export const changeTranslation = (settings: ScriptureSettings, previous: BibleTranslation | null, next: BibleTranslation | null) => {
	// Reference suffixes match without regard to case. Leave existing configurations editable.
	if (next && next.name !== previous?.name && settings.translations.some(
		item => item !== previous && item.name.toUpperCase() === next.name.toUpperCase()
	)) {
		throw new Error(`A translation named ${next.name} is already configured.`);
	}
	const translations = [...settings.translations];
	if (previous) {
		const index = translations.indexOf(previous);
		if (index < 0) throw new Error('The translation being edited is no longer configured.');
		if (next) translations[index] = next;
		else translations.splice(index, 1);
	} else if (next) {
		translations.push(next);
	}
	const first = !settings.translations.length;
	const defaultTranslation = first || settings.defaultTranslation === previous?.name
		? next?.name ?? translations[0]?.name ?? ''
		: settings.defaultTranslation;
	const sidebarDefaultTranslation = first || settings.sidebarDefaultTranslation === previous?.name
		? next?.name ?? defaultTranslation
		: settings.sidebarDefaultTranslation;
	return { translations, defaultTranslation, sidebarDefaultTranslation };
};

export interface TranslationFields {
	filePath: string;
	name: string;
	fullName: string;
	availableAsNotes: boolean;
	notesDirectory: string;
}

export type TranslationFieldErrors = Partial<Record<keyof TranslationFields, string>>;

// Takes the dialog's values, returns an error message for each field that cannot be saved
export const validateTranslationFields = (
	fields: TranslationFields,
	settings: ScriptureSettings,
	previous: BibleTranslation | null,
	normalize: (path: string) => string = path => path,
): TranslationFieldErrors => {
	const others = settings.translations.filter(item => item !== previous);
	const errors: TranslationFieldErrors = {};
	const filePath = fields.filePath.trim();
	const name = fields.name.trim();

	if (!filePath) errors.filePath = 'Choose a Bible data file.';
	else if (others.some(item => normalize(item.filePath) === normalize(filePath))) {
		errors.filePath = 'Another translation already uses this file.';
	}
	if (!name) errors.name = 'Enter an abbreviation.';
	else if (others.some(item => item.name.toUpperCase() === name.toUpperCase())) {
		errors.name = `A translation named ${name} is already configured.`;
	}
	if (!fields.fullName.trim()) errors.fullName = 'Enter a full name.';
	if (fields.availableAsNotes && !fields.notesDirectory.trim()) {
		errors.notesDirectory = 'Choose the folder that holds the chapter notes.';
	}
	return errors;
};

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

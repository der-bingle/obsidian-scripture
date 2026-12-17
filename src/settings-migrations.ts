import { DEFAULT_SETTINGS } from './types';
import type { BibleTranslation, ReferenceFormat, ScriptureSettings } from './types';
import { parseScriptureSidebarState } from './scripture-sidebar-state';

interface LegacyScriptureSettings extends Partial<ScriptureSettings> {
	referenceFormat?: ReferenceFormat;
	bibleDataPath?: string;
	defaultVersion?: string;
	bibleNoteTabTitleMode?: unknown;
}

export interface SettingsMigrationResult {
	settings: ScriptureSettings;
	didMigrate: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

export const migrateStoredSettings = (
	storedData: unknown,
	normalizePath: (path: string) => string = path => path,
): SettingsMigrationResult => {
	const hasStoredData = isRecord(storedData);
	const loaded = (hasStoredData ? storedData : {}) as LegacyScriptureSettings;
	const currentSettings = { ...loaded };
	delete currentSettings.referenceFormat;
	delete currentSettings.bibleDataPath;
	delete currentSettings.defaultVersion;
	delete currentSettings.bibleNoteTabTitleMode;

	const settings: ScriptureSettings = { ...DEFAULT_SETTINGS, ...currentSettings };
	let didMigrate = 'bibleNoteTabTitleMode' in loaded;
	settings.openScriptureLinksInSidebar = loaded.openScriptureLinksInSidebar === true;

	if (loaded.referenceFormat && !loaded.calloutReferenceFormat) {
		settings.calloutReferenceFormat = loaded.referenceFormat;
		didMigrate = true;
	}

	if (loaded.bibleDataPath && settings.translations.length === 0) {
		const name = loaded.defaultVersion || 'Default';
		const translation: BibleTranslation = {
			name,
			fullName: name,
			filePath: normalizePath(loaded.bibleDataPath),
		};
		settings.translations = [translation];
		settings.defaultTranslation = name;
		didMigrate = true;
	}

	if (hasStoredData && loaded.linkPathFormat !== 'configured-path' && loaded.linkPathFormat !== 'basename') {
		settings.linkPathFormat = 'configured-path';
		didMigrate = true;
	}

	if (hasStoredData && loaded.scriptureListReferenceAction !== undefined
		&& loaded.scriptureListReferenceAction !== 'note' && loaded.scriptureListReferenceAction !== 'sidebar') {
		settings.scriptureListReferenceAction = 'note';
		didMigrate = true;
	}

	if (hasStoredData && (typeof loaded.sidebarDefaultTranslation !== 'string'
		|| !settings.translations.some(translation => translation.name === loaded.sidebarDefaultTranslation))) {
		settings.sidebarDefaultTranslation = settings.defaultTranslation;
		didMigrate = true;
	}

	if (hasStoredData && loaded.lastSidebarState !== null && loaded.lastSidebarState !== undefined) {
		const parsedState = parseScriptureSidebarState(loaded.lastSidebarState, settings);
		if (JSON.stringify(parsedState) !== JSON.stringify(loaded.lastSidebarState)) didMigrate = true;
		settings.lastSidebarState = parsedState;
	}

	return { settings, didMigrate };
};

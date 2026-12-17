import { normalizePath } from 'obsidian';
import type { App, TFile } from 'obsidian';
import type { BibleTranslation, ScriptureSettings } from './types';

export interface BibleNoteChapterReference {
	bookId: string;
	chapter: number;
}

export const getNoteEnabledTranslations = (settings: ScriptureSettings): BibleTranslation[] =>
	settings.translations.filter(translation => translation.availableAsNotes && !!translation.notesDirectory);

export const normalizeNotesDirectory = (directory: string): string =>
	!directory ? '' : `${normalizePath(directory)}/`;

export const getBibleNoteTranslation = (settings: ScriptureSettings, file: TFile): BibleTranslation | null =>
	getNoteEnabledTranslations(settings).find(translation =>
		file.path.startsWith(normalizeNotesDirectory(translation.notesDirectory || ''))
	) || null;

export const isBibleNoteFile = (settings: ScriptureSettings, file: TFile): boolean =>
	!!getBibleNoteTranslation(settings, file);

export const getBibleNoteChapterReference = (
	app: App,
	settings: ScriptureSettings,
	file: TFile,
): BibleNoteChapterReference | null => {
	if (!isBibleNoteFile(settings, file)) return null;
	const frontmatterId: unknown = app.metadataCache.getFileCache(file)?.frontmatter?.id;
	if (typeof frontmatterId !== 'string') return null;
	const match = /^([A-Z0-9]{3})\.(\d{1,3})$/i.exec(frontmatterId.trim());
	if (!match?.[1] || !match[2]) return null;
	const chapter = Number(match[2]);
	return Number.isInteger(chapter) && chapter > 0
		? { bookId: match[1].toUpperCase(), chapter }
		: null;
};

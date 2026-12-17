import { Notice, normalizePath } from 'obsidian';
import type { App } from 'obsidian';
import { detectReferences } from 'scripture-references';
import { getNoteEnabledTranslations } from './bible-note-utils';
import type { BibleDataLoader } from './bible-data-loader';
import type { ScriptureAPI, ScriptureSettings } from './types';

const noteTranslation = (settings: ScriptureSettings, requested: string | null) => {
	const enabled = getNoteEnabledTranslations(settings);
	return enabled.find(t => requested && t.name.toUpperCase() === requested.toUpperCase())
		|| enabled.find(t => t.name === settings.defaultTranslation)
		|| enabled[0];
};

const findChapterPath = (app: App, directory: string, book: string, chapter: number) => {
	const normalized = normalizePath(directory);
	const prefix = normalized.endsWith('/') ? normalized : `${normalized}/`;
	const titles = book === 'Psalms' || book === 'Psalm' ? ['Psalm', 'Psalms'] : [book];
	const names = titles.map(title => `${title} ${chapter}`);
	return app.vault.getMarkdownFiles().find(file =>
		file.path.startsWith(prefix) && names.includes(file.basename)
	)?.path;
};

export const openResolvedScriptureNote = async (
	app: App, path: string, anchor?: string, newLeaf = false,
): Promise<void> => {
	const target = anchor ? `${path}#${anchor}` : path;
	await app.workspace.openLinkText(target, app.workspace.getActiveFile()?.path || '', newLeaf, { active: true });
};

export const createScriptureNotes = (
	app: App,
	dataLoader: BibleDataLoader,
	getSettings: () => ScriptureSettings,
	parseReference: ScriptureAPI['parseScriptureReference'],
) => {
	const resolveScriptureNote: ScriptureAPI['resolveScriptureNote'] = async input => {
		if (!input?.trim()) return null;
		const { reference, translation: requested } = parseReference(input.trim());
		const translation = noteTranslation(getSettings(), requested);
		if (!translation) return null;

		const ref = Array.from(detectReferences(reference))[0]?.ref;
		if (!ref) return null;

		// Chapter notes only need a matching book and file, even for verses absent from the data.
		const data = await dataLoader.loadTranslation(translation);
		const id = String(ref.book || '').toUpperCase();
		const book = data?.books?.find(candidate => candidate.id === id);
		if (!book || !ref.start_chapter || !translation.notesDirectory) return null;

		const path = findChapterPath(app, translation.notesDirectory, book.title, ref.start_chapter);
		if (!path) return null;
		return { reference, translation: translation.name, path, anchor: ref.start_verse ? String(ref.start_verse) : undefined };
	};

	const openScriptureNote: ScriptureAPI['openScriptureNote'] = async (input, options) => {
		const resolved = await resolveScriptureNote(input);
		if (!resolved) {
			if (!options?.silent) new Notice('Could not resolve Scripture note from input');
			return false;
		}
		await openResolvedScriptureNote(app, resolved.path, resolved.anchor, !!options?.openInNewLeaf);
		return true;
	};

	return { resolveScriptureNote, openScriptureNote };
};

import { HoverPopover, editorInfoField, editorLivePreviewField, parseLinktext } from 'obsidian';
import type { App, HoverParent, Plugin } from 'obsidian';
import { EditorView } from '@codemirror/view';
import { getBibleNoteChapterReference } from './bible-note-utils';
import { getScriptureLinkVerse } from './scripture-link-routing';
import { renderScripturePassage } from './scripture-passage-renderer';
import { getScriptureHoverRange } from './scripture-hover-reference';
import type { BibleDataLoader } from './bible-data-loader';
import type { BibleTranslation, ScriptureSettings } from './types';

// Resolve editor links against the current document, including folded aliases.
const getEditorLink = (app: App, element: HTMLElement): { linktext: string; sourcePath: string } | null => {
	const view = EditorView.findFromDOM(element);
	if (!view?.state.field(editorLivePreviewField, false)) return null;
	const info = view.state.field(editorInfoField, false);
	if (!info?.file) return null;
	const position = view.posAtDOM(element);
	const link = app.metadataCache.getFileCache(info.file)?.links?.find(candidate =>
		position >= candidate.position.start.offset && position < candidate.position.end.offset
		&& candidate.position.end.offset <= view.state.doc.length
		&& view.state.sliceDoc(candidate.position.start.offset, candidate.position.end.offset) === candidate.original);
	if (link) return { linktext: link.link, sourcePath: info.file.path };
	return null;
};

// Show translation data in a native popover before the empty chapter-note preview runs.
export const registerScriptureHover = (
	plugin: Plugin,
	app: App,
	dataLoader: BibleDataLoader,
	getSettings: () => ScriptureSettings,
	getTranslation: () => BibleTranslation | null,
): void => {
	const parent: HoverParent = { hoverPopover: null };
	let current: HoverPopover | null = null;
	let currentTarget: HTMLElement | null = null;
	plugin.register(() => current?.unload());

	const registerDocument = (document: Document): void => {
		plugin.registerDomEvent(document, 'mouseover', event => {
			const element = event.target;
			if (!(element instanceof document.defaultView!.HTMLElement)) return;
			const target = element.closest<HTMLElement>('a.internal-link, .cm-hmd-internal-link');
			if (!target || target.closest('.scripture-hover')) return;
			const reading = target.closest('.markdown-preview-view');
			const leaf = app.workspace.getLeavesOfType('markdown').find(leaf => leaf.view.containerEl.contains(target));
			const link = reading
				? { linktext: target.getAttribute('data-href') || target.getAttribute('href') || '', sourcePath: leaf?.getViewState().state?.file }
				: getEditorLink(app, target);
			if (!link || typeof link.sourcePath !== 'string') return;
			const { path, subpath } = parseLinktext(link.linktext);
			const file = app.metadataCache.getFirstLinkpathDest(path, link.sourcePath);
			const chapter = file && getBibleNoteChapterReference(app, getSettings(), file);
			const translation = getTranslation();
			if (!chapter || !translation) return;
			const range = getScriptureHoverRange(chapter, getScriptureLinkVerse(subpath), target.textContent || '');
			if (!range) return;
			// Capture prevents the native preview from opening a second popup.
			event.stopImmediatePropagation();
			if (currentTarget === target && current?.state !== 3) return;
			current?.unload();
			const popover = new HoverPopover(parent, target, 300);
			current = popover;
			currentTarget = target;
			popover.hoverEl.addClass('scripture-hover');
			const content = popover.hoverEl.createDiv({ cls: 'scripture-hover-content' });
			content.setText('Loading passage…');
			void dataLoader.loadTranslation(translation).then(data => {
				if (current !== popover || popover.state === 3) return;
				const book = data?.books.find(book => book.id === chapter.bookId);
				const verses = book?.chapters.find(item => item.chapter === chapter.chapter)?.verses
					.filter(verse => !subpath || (verse.verse >= range.start && verse.verse <= range.end));
				content.empty();
				const suffix = !subpath ? '' : `:${range.start}${range.end > range.start ? `–${range.end}` : ''}`;
				content.createDiv({ cls: 'scripture-hover-reference', text: `${book?.title || chapter.bookId} ${chapter.chapter}${suffix} · ${translation.name}` });
				if (!verses?.length) {
					content.createEl('p', { text: 'Passage unavailable in this translation.' });
					return;
				}
				const settings = getSettings();
				const numbers = settings.verseNumbersVisible ? 'bible-numbers-all' : 'bible-numbers-none';
				const passage = content.createDiv({ cls: ['scripture-hover-passage', 'scripture-sidebar-reading', numbers] });
				renderScripturePassage(passage, verses);
			}).catch(error => {
				console.error('Unable to load Scripture hover preview:', error);
				if (current === popover && popover.state !== 3) content.setText('Unable to load passage.');
			});
		}, { capture: true });
	};
	registerDocument(app.workspace.containerEl.ownerDocument);
	plugin.registerEvent(app.workspace.on('window-open', (_window, window) => registerDocument(window.document)));
};

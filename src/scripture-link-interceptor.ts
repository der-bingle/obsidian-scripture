import { MarkdownRenderChild, Notice, parseLinktext, editorInfoField, editorLivePreviewField } from 'obsidian';
import type { App, Plugin } from 'obsidian';
import { Prec } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { getBibleNoteChapterReference } from './bible-note-utils';
import { getScriptureLinkVerse, isPlainScriptureClick } from './scripture-link-routing';
import type { ScriptureSettings } from './types';
import type { ScriptureSidebarNavigationTarget } from './scripture-sidebar-state';

export const registerScriptureLinkInterceptor = (
	plugin: Plugin,
	app: App,
	getSettings: () => ScriptureSettings,
	openSidebar: (target: ScriptureSidebarNavigationTarget) => Promise<boolean>,
): void => {
	const handleLink = (event: MouseEvent, linktext: string, sourcePath: string): boolean => {
		if (!getSettings().openScriptureLinksInSidebar || !isPlainScriptureClick(event)) return false;
		const { path, subpath } = parseLinktext(linktext);
		if (!path) return false;
		const anchorVerse = getScriptureLinkVerse(subpath);
		if (anchorVerse === null) return false;
		const file = app.metadataCache.getFirstLinkpathDest(path, sourcePath);
		if (!file || file.path === sourcePath) return false;
		const chapter = getBibleNoteChapterReference(app, getSettings(), file);
		if (!chapter) return false;
		event.preventDefault();
		event.stopPropagation();
		void openSidebar({ ...chapter, anchorVerse }).catch(error => {
			console.error('Unable to open Scripture link in sidebar:', error);
			new Notice('Unable to open Scripture link in sidebar');
		});
		return true;
	};

	plugin.registerMarkdownPostProcessor((element, context) => {
		const child = new MarkdownRenderChild(element);
		context.addChild(child);
		child.registerDomEvent(element, 'click', event => {
			const target = event.target;
			if (!(target instanceof element.ownerDocument.defaultView!.Element)) return;
			const anchor = target.closest('a.internal-link');
			const href = anchor?.getAttribute('data-href') ?? anchor?.getAttribute('href');
			if (href) handleLink(event, href, context.sourcePath);
		}, { capture: true });
	});

	plugin.registerEditorExtension(Prec.highest(EditorView.domEventHandlers({
		click: (event, view) => {
			if (!getSettings().openScriptureLinksInSidebar || !isPlainScriptureClick(event)
				|| !view.state.field(editorLivePreviewField, false)) return false;
			const info = view.state.field(editorInfoField, false);
			const position = view.posAtCoords({ x: event.clientX, y: event.clientY });
			if (!info?.file || position === null) return false;
			const cache = app.metadataCache.getFileCache(info.file);
			const link = cache?.links?.find(candidate =>
				position >= candidate.position.start.offset && position < candidate.position.end.offset
				&& candidate.position.end.offset <= view.state.doc.length
				&& view.state.sliceDoc(candidate.position.start.offset, candidate.position.end.offset) === candidate.original);
			return link ? handleLink(event, link.link, info.file.path) : false;
		},
	})));
};

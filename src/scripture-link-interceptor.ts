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
	const handleLink = (event: MouseEvent | TouchEvent, linktext: string, sourcePath: string): boolean => {
		if (!getSettings().openScriptureLinksInSidebar) return false;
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
			if (href && isPlainScriptureClick(event)) handleLink(event, href, context.sourcePath);
		}, { capture: true });
	});

	const handleEditorLink = (event: MouseEvent | TouchEvent, view: EditorView, x: number, y: number): boolean => {
		if (!getSettings().openScriptureLinksInSidebar
			|| !view.state.field(editorLivePreviewField, false)) return false;
		const info = view.state.field(editorInfoField, false);
		const position = view.posAtCoords({ x, y });
		if (!info?.file || position === null) return false;
		const cache = app.metadataCache.getFileCache(info.file);
		const link = cache?.links?.find(candidate =>
			position >= candidate.position.start.offset && position < candidate.position.end.offset
			&& candidate.position.end.offset <= view.state.doc.length
			&& view.state.sliceDoc(candidate.position.start.offset, candidate.position.end.offset) === candidate.original);
		return link ? handleLink(event, link.link, info.file.path) : false;
	};

	const touches = new WeakMap<EditorView, { id: number; x: number; y: number; time: number }>();
	plugin.registerEditorExtension(Prec.highest(EditorView.domEventHandlers({
		click: (event, view) => isPlainScriptureClick(event)
			&& handleEditorLink(event, view, event.clientX, event.clientY),
		touchstart: (event, view) => {
			touches.delete(view);
			const touch = event.touches[0];
			if (event.touches.length === 1 && touch) {
				touches.set(view, { id: touch.identifier, x: touch.clientX, y: touch.clientY, time: event.timeStamp });
			}
			return false;
		},
		touchmove: (event, view) => {
			const start = touches.get(view);
			const touch = Array.from(event.touches).find(touch => touch.identifier === start?.id);
			if (!start || !touch || Math.abs(touch.clientX - start.x) >= 5 || Math.abs(touch.clientY - start.y) >= 5) {
				touches.delete(view);
			}
			return false;
		},
		touchcancel: (_event, view) => {
			touches.delete(view);
			return false;
		},
		// iOS calls its editor link handler directly on touchend, before a DOM click reaches CodeMirror.
		touchend: (event, view) => {
			const start = touches.get(view);
			touches.delete(view);
			const touch = Array.from(event.changedTouches).find(touch => touch.identifier === start?.id);
			if (!start || !touch || event.touches.length || event.timeStamp - start.time >= 600
				|| Math.abs(touch.clientX - start.x) >= 5 || Math.abs(touch.clientY - start.y) >= 5
				|| !isPlainScriptureClick({ button: 0, ctrlKey: event.ctrlKey, metaKey: event.metaKey,
					shiftKey: event.shiftKey, altKey: event.altKey })) return false;
			return handleEditorLink(event, view, touch.clientX, touch.clientY);
		},
	})));
};

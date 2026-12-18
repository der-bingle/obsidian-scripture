import { getEditorLinkAt } from './scripture-editor-link';
import { MarkdownRenderChild, Notice, parseLinktext, editorInfoField, editorLivePreviewField } from 'obsidian';
import type { App, Plugin } from 'obsidian';
import { Prec } from '@codemirror/state';
import { EditorView, ViewPlugin } from '@codemirror/view';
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
		if (getSettings().linkDestination !== 'sidebar') return false;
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

	const handleEditorLink = (event: MouseEvent | TouchEvent, view: EditorView, x: number, y: number): boolean => {
		if (getSettings().linkDestination !== 'sidebar'
			|| !view.state.field(editorLivePreviewField, false)) return false;
		const info = view.state.field(editorInfoField, false);
		const position = view.posAtCoords({ x, y });
		if (!info?.file || position === null) return false;
		if (view.dom.closest('.cm-table-widget')) {
			const target = event.target;
			if (!(target instanceof view.dom.ownerDocument.defaultView!.Element) || !target.closest('.cm-underline')) return false;
		}
		const link = getEditorLinkAt(app, info.file, view, position);
		return link ? handleLink(event, link.link, info.file.path) : false;
	};

	const touches = new WeakMap<object, { id: number; x: number; y: number; time: number }>();
	const startTouch = (event: TouchEvent, scope: object): false => {
		touches.delete(scope);
		const touch = event.touches[0];
		if (event.touches.length === 1 && touch) {
			touches.set(scope, { id: touch.identifier, x: touch.clientX, y: touch.clientY, time: event.timeStamp });
		}
		return false;
	};

	const moveTouch = (event: TouchEvent, scope: object): false => {
		const start = touches.get(scope);
		const touch = Array.from(event.touches).find(touch => touch.identifier === start?.id);
		if (!start || !touch || Math.abs(touch.clientX - start.x) >= 5 || Math.abs(touch.clientY - start.y) >= 5) {
			touches.delete(scope);
		}
		return false;
	};

	const cancelTouch = (_event: TouchEvent, scope: object): false => {
		touches.delete(scope);
		return false;
	};

	const finishTap = (event: TouchEvent, scope: object): Touch | undefined => {
		const start = touches.get(scope);
		touches.delete(scope);
		const touch = Array.from(event.changedTouches).find(touch => touch.identifier === start?.id);
		if (!start || !touch || event.touches.length || event.timeStamp - start.time >= 600
			|| Math.abs(touch.clientX - start.x) >= 5 || Math.abs(touch.clientY - start.y) >= 5
			|| !isPlainScriptureClick({ button: 0, ctrlKey: event.ctrlKey, metaKey: event.metaKey,
				shiftKey: event.shiftKey, altKey: event.altKey })) return;
		return touch;
	};

	const renderSources = new WeakMap<EventTarget, string>();
	const getRenderRoot = (event: MouseEvent | TouchEvent) =>
		event.composedPath().find(node => renderSources.has(node));

	plugin.registerMarkdownPostProcessor((element, context) => {
		const child = new MarkdownRenderChild(element);
		renderSources.set(element, context.sourcePath);
		child.register(() => renderSources.delete(element));
		context.addChild(child);
		child.registerDomEvent(element, 'click', event => {
			if (!isPlainScriptureClick(event) || getRenderRoot(event) !== element) return;
			const target = event.target;
			if (!(target instanceof element.ownerDocument.defaultView!.Element)) return;
			const anchor = target.closest('a.internal-link');
			const href = anchor?.getAttribute('data-href') ?? anchor?.getAttribute('href');
			if (href) handleLink(event, href, context.sourcePath);
		}, { capture: true });
	});

	// Rendered widgets and Properties can sit outside CodeMirror's content event stream.
	plugin.registerEditorExtension(ViewPlugin.define(view => {
		const controller = new AbortController();
		const { dom } = view;
		const options = { capture: true, signal: controller.signal };
		const handleRenderedLink = (event: MouseEvent | TouchEvent) => {
			if (!view.state.field(editorLivePreviewField, false)) return;
			const target = event.target;
			if (!(target instanceof dom.ownerDocument.defaultView!.Element)) return;
			const property = target.closest('.metadata-link-inner.internal-link[data-href]');
			const propertyHref = property?.getAttribute('data-href');
			if (propertyHref) {
				const file = view.state.field(editorInfoField, false)?.file;
				if (file) handleLink(event, propertyHref, file.path);
				return;
			}
			if (event.type !== 'touchend') return;
			const root = getRenderRoot(event);
			const sourcePath = root && renderSources.get(root);
			const anchor = target.closest('a.internal-link');
			const href = anchor?.getAttribute('data-href') ?? anchor?.getAttribute('href');
			if (sourcePath && href) handleLink(event, href, sourcePath);
		};
		dom.addEventListener('click', event => {
			if (isPlainScriptureClick(event)) handleRenderedLink(event);
		}, options);
		dom.addEventListener('touchstart', event => startTouch(event, dom), { ...options, passive: true });
		dom.addEventListener('touchmove', event => moveTouch(event, dom), { ...options, passive: true });
		dom.addEventListener('touchcancel', event => cancelTouch(event, dom), options);
		dom.addEventListener('touchend', event => {
			if (finishTap(event, dom)) handleRenderedLink(event);
		}, { ...options, passive: false });
		return { destroy: () => controller.abort() };
	}));

	plugin.registerEditorExtension(Prec.highest(EditorView.domEventHandlers({
		click: (event, view) => isPlainScriptureClick(event)
			&& handleEditorLink(event, view, event.clientX, event.clientY),
		touchstart: startTouch,
		touchmove: moveTouch,
		touchcancel: cancelTouch,
		// iOS calls its editor link handler directly on touchend, before a DOM click reaches CodeMirror.
		touchend: (event, view) => {
			const touch = finishTap(event, view);
			return touch ? handleEditorLink(event, view, touch.clientX, touch.clientY) : false;
		},
	})));
};

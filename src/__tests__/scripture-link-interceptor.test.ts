import { describe, expect, it, vi } from 'vitest';
import type { App, Plugin } from 'obsidian';
import type { EditorView } from '@codemirror/view';
import type { ScriptureSettings } from '../types';

vi.mock('obsidian', () => ({
	MarkdownRenderChild: vi.fn(function (this: { register: () => void; registerDomEvent: unknown }) {
		this.register = vi.fn();
		this.registerDomEvent = (_element: HTMLElement, type: string, handler: Handlers[string]) => {
			Object.assign(this, { [type]: handler });
		};
	}),
	Notice: vi.fn(),
	editorInfoField: 'info',
	editorLivePreviewField: 'preview',
	parseLinktext: (link: string) => {
		const [path, verse] = link.split('#');
		return { path, subpath: verse ? `#${verse}` : '' };
	},
}));
vi.mock('@codemirror/state', () => ({ Prec: { highest: (extension: unknown) => extension } }));
vi.mock('@codemirror/view', () => ({
	EditorView: { domEventHandlers: (handlers: Handlers) => handlers },
	ViewPlugin: { define: (create: (view: EditorView) => unknown) => create },
}));
vi.mock('../bible-note-utils', () => ({
	getBibleNoteChapterReference: () => ({ bookId: 'ROM', chapter: 8 }),
}));

import { registerScriptureLinkInterceptor } from '../scripture-link-interceptor';

type Handlers = Record<string, (event: TouchEvent & MouseEvent, view: EditorView) => void>;
type RenderContext = Parameters<Parameters<Plugin['registerMarkdownPostProcessor']>[0]>[1];

const setup = (surface = 'editor') => {
	let editorHandlers: Handlers = {};
	const captureHandlers: Handlers = {};
	let renderHandlers: Handlers = {};
	const settings = { openScriptureLinksInSidebar: true } as ScriptureSettings;
	const isEditingCell = surface === 'active table cell';
	const isRendered = surface === 'rendered widget' || surface === 'Reading view';
	const getAttribute = () => 'Romans 8#12';
	const target = {
		closest: (selector: string) => {
			if (selector === '.cm-underline' && isEditingCell) return target;
			if (selector === '.metadata-link-inner.internal-link[data-href]' && surface === 'Properties') return target;
			if (selector === 'a.internal-link' && isRendered) return target;
			return null;
		},
		getAttribute,
	};
	const ownerDocument = { defaultView: { Element: Object } };
	const dom = {
		ownerDocument,
		closest: () => isEditingCell ? {} : null,
		addEventListener: (type: string, handler: Handlers[string]) => { captureHandlers[type] = handler; },
	};
	const registerMarkdownPostProcessor = vi.fn<Plugin['registerMarkdownPostProcessor']>();
	const plugin = {
		registerMarkdownPostProcessor,
		registerEditorExtension: (extension: Handlers | ((view: EditorView) => unknown)) => {
			if (typeof extension === 'function') extension(view);
			else editorHandlers = extension;
		},
	} as unknown as Plugin;
	const original = isEditingCell ? '[[Romans 8#12\\|Alias]]' : '[[Romans 8#12]]';
	const text = isEditingCell ? 'Cell: [[Romans 8#12|Alias]]' : original;
	const resolveLink = vi.fn(() => ({ path: 'Bible/Romans 8.md' }));
	const app = { metadataCache: {
		getFirstLinkpathDest: resolveLink,
		getFileCache: () => ({ links: [{ link: 'Romans 8#12', original, position: {
			start: { offset: isEditingCell ? 500 : 0 }, end: { offset: (isEditingCell ? 500 : 0) + original.length },
		} }] }),
	} } as unknown as App;
	const view = {
		dom,
		state: {
			field: (field: string) => field === 'preview' ? true : { file: { path: 'Test.md' } },
			doc: text,
			sliceDoc: () => text,
		},
		posAtCoords: () => isEditingCell ? 10 : 5,
	} as unknown as EditorView;
	const openSidebar = vi.fn().mockResolvedValue(true);
	registerScriptureLinkInterceptor(plugin, app, () => settings, openSidebar);
	const element = { ownerDocument } as unknown as HTMLElement;
	const outerElement = { ownerDocument } as unknown as HTMLElement;
	if (isRendered) {
		const postProcess = registerMarkdownPostProcessor.mock.calls[0]![0];
		const context: RenderContext = {
			docId: 'test',
			sourcePath: 'Test.md',
			frontmatter: undefined,
			getSectionInfo: () => null,
			addChild: vi.fn(),
		};
		void postProcess(outerElement, context);
		void postProcess(element, {
			...context,
			sourcePath: 'Embedded note.md',
			addChild: child => { renderHandlers = child as unknown as Handlers; },
		});
	}
	const send = (type: string, overrides: Record<string, unknown> = {}) => {
		const touch = { identifier: 1, clientX: 20, clientY: 30 };
		const preventDefault = vi.fn();
		const stopPropagation = vi.fn();
		const event = {
			timeStamp: type === 'touchstart' ? 0 : 100,
			touches: type === 'touchend' || type === 'touchcancel' ? [] : [touch],
			changedTouches: [touch],
			button: 0, clientX: 20, clientY: 30,
			ctrlKey: false, metaKey: false, shiftKey: false, altKey: false,
			type, target, composedPath: () => [target, element, outerElement, dom], preventDefault, stopPropagation, ...overrides,
		} as unknown as TouchEvent & MouseEvent;
		if (surface !== 'Reading view') captureHandlers[type]?.(event, view);
		if (!preventDefault.mock.calls.length) {
			const handlers = isRendered ? renderHandlers : editorHandlers;
			handlers[type]?.(event, view);
		}
		return { preventDefault, stopPropagation };
	};
	return { send, openSidebar, resolveLink, settings };
};

describe.each(['editor', 'rendered widget', 'active table cell', 'Properties'])('Live Preview Scripture link interception in %s', surface => {
	it('consumes a short touch tap before native iOS navigation runs', () => {
		const { send, openSidebar } = setup(surface);
		send('touchstart');
		const { preventDefault, stopPropagation } = send('touchend');
		expect(preventDefault).toHaveBeenCalledOnce();
		expect(stopPropagation).toHaveBeenCalledOnce();
		expect(openSidebar).toHaveBeenCalledExactlyOnceWith({ bookId: 'ROM', chapter: 8, anchorVerse: 12 });
	});

	it.each(['scroll', 'long press', 'cancel', 'multi-touch', 'modified tap', 'unmatched touch', 'no start'])(
		'leaves %s native', gesture => {
			const { send, openSidebar } = setup(surface);
			if (gesture !== 'no start') send('touchstart');
			if (gesture === 'scroll') send('touchmove', { touches: [{ identifier: 1, clientX: 40, clientY: 30 }] });
			if (gesture === 'cancel') send('touchcancel');
			if (gesture === 'multi-touch') send('touchstart', { touches: [{ identifier: 1 }, { identifier: 2 }] });
			const { preventDefault } = send('touchend', {
				...(gesture === 'long press' ? { timeStamp: 600 } : {}),
				...(gesture === 'modified tap' ? { metaKey: true } : {}),
				...(gesture === 'unmatched touch' ? { changedTouches: [{ identifier: 2 }] } : {}),
			});
			expect(preventDefault).not.toHaveBeenCalled();
			expect(openSidebar).not.toHaveBeenCalled();
		},
	);

	it('respects the setting for touch taps', () => {
		const { send, settings, openSidebar } = setup(surface);
		settings.openScriptureLinksInSidebar = false;
		send('touchstart');
		expect(send('touchend').preventDefault).not.toHaveBeenCalled();
		expect(openSidebar).not.toHaveBeenCalled();
	});

	it('keeps desktop plain clicks routed and modified clicks native', () => {
		const { send, openSidebar } = setup(surface);
		expect(send('click', { metaKey: true }).preventDefault).not.toHaveBeenCalled();
		expect(send('click').preventDefault).toHaveBeenCalledOnce();
		expect(openSidebar).toHaveBeenCalledOnce();
	});
});

it('uses the existing click path in Reading view', () => {
	const { send, openSidebar } = setup('Reading view');
	send('touchstart');
	expect(send('touchend').preventDefault).not.toHaveBeenCalled();
	expect(send('click').preventDefault).toHaveBeenCalledOnce();
	expect(openSidebar).toHaveBeenCalledExactlyOnceWith({ bookId: 'ROM', chapter: 8, anchorVerse: 12 });
});

it.each(['touchend', 'click'])('resolves rendered links relative to the closest embedded source on %s', type => {
	const { send, resolveLink } = setup('rendered widget');
	send('touchstart');
	send(type);
	expect(resolveLink).toHaveBeenCalledExactlyOnceWith('Romans 8', 'Embedded note.md');
});

import { describe, expect, it, vi } from 'vitest';
import type { App, Plugin } from 'obsidian';
import type { EditorView } from '@codemirror/view';
import type { ScriptureSettings } from '../types';

vi.mock('obsidian', () => ({
	MarkdownRenderChild: vi.fn(),
	Notice: vi.fn(),
	editorInfoField: 'info',
	editorLivePreviewField: 'preview',
	parseLinktext: (link: string) => {
		const [path, verse] = link.split('#');
		return { path, subpath: verse ? `#${verse}` : '' };
	},
}));
vi.mock('@codemirror/state', () => ({ Prec: { highest: (extension: unknown) => extension } }));
vi.mock('@codemirror/view', () => ({ EditorView: { domEventHandlers: (handlers: unknown) => handlers } }));
vi.mock('../bible-note-utils', () => ({
	getBibleNoteChapterReference: () => ({ bookId: 'ROM', chapter: 8 }),
}));

import { registerScriptureLinkInterceptor } from '../scripture-link-interceptor';

type Handlers = Record<string, (event: TouchEvent & MouseEvent, view: EditorView) => boolean>;

const setup = () => {
	let handlers: Handlers = {};
	const settings = { openScriptureLinksInSidebar: true } as ScriptureSettings;
	const plugin = {
		registerMarkdownPostProcessor: vi.fn(),
		registerEditorExtension: (extension: Handlers) => { handlers = extension; },
	} as unknown as Plugin;
	const original = '[[Romans 8#12]]';
	const app = { metadataCache: {
		getFirstLinkpathDest: () => ({ path: 'Bible/Romans 8.md' }),
		getFileCache: () => ({ links: [{ link: 'Romans 8#12', original, position: {
			start: { offset: 0 }, end: { offset: original.length },
		} }] }),
	} } as unknown as App;
	const view = {
		state: {
			field: (field: string) => field === 'preview' ? true : { file: { path: 'Test.md' } },
			doc: { length: original.length },
			sliceDoc: () => original,
		},
		posAtCoords: () => 5,
	} as unknown as EditorView;
	const openSidebar = vi.fn().mockResolvedValue(true);
	registerScriptureLinkInterceptor(plugin, app, () => settings, openSidebar);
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
			preventDefault, stopPropagation, ...overrides,
		} as unknown as TouchEvent & MouseEvent;
		return { preventDefault, stopPropagation, handled: handlers[type]!(event, view) };
	};
	return { send, openSidebar, settings };
};

describe('Live Preview Scripture link interception', () => {
	it('consumes a short touch tap before native iOS navigation runs', () => {
		const { send, openSidebar } = setup();
		send('touchstart');
		const { preventDefault, stopPropagation, handled } = send('touchend');
		expect(handled).toBe(true);
		expect(preventDefault).toHaveBeenCalledOnce();
		expect(stopPropagation).toHaveBeenCalledOnce();
		expect(openSidebar).toHaveBeenCalledExactlyOnceWith({ bookId: 'ROM', chapter: 8, anchorVerse: 12 });
	});

	it.each(['scroll', 'long press', 'cancel', 'multi-touch', 'modified tap', 'unmatched touch', 'no start'])(
		'leaves %s native', gesture => {
			const { send, openSidebar } = setup();
			if (gesture !== 'no start') send('touchstart');
			if (gesture === 'scroll') send('touchmove', { touches: [{ identifier: 1, clientX: 40, clientY: 30 }] });
			if (gesture === 'cancel') send('touchcancel');
			if (gesture === 'multi-touch') send('touchstart', { touches: [{ identifier: 1 }, { identifier: 2 }] });
			const { preventDefault, handled } = send('touchend', {
				...(gesture === 'long press' ? { timeStamp: 600 } : {}),
				...(gesture === 'modified tap' ? { metaKey: true } : {}),
				...(gesture === 'unmatched touch' ? { changedTouches: [{ identifier: 2 }] } : {}),
			});
			expect(handled).toBe(false);
			expect(preventDefault).not.toHaveBeenCalled();
			expect(openSidebar).not.toHaveBeenCalled();
		},
	);

	it('respects the setting for touch taps', () => {
		const { send, settings, openSidebar } = setup();
		settings.openScriptureLinksInSidebar = false;
		send('touchstart');
		expect(send('touchend').handled).toBe(false);
		expect(openSidebar).not.toHaveBeenCalled();
	});

	it('keeps desktop plain clicks routed and modified clicks native', () => {
		const { send, openSidebar } = setup();
		expect(send('click', { metaKey: true }).handled).toBe(false);
		expect(send('click').handled).toBe(true);
		expect(openSidebar).toHaveBeenCalledOnce();
	});
});
